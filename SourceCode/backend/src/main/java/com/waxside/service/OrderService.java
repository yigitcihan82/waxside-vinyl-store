package com.waxside.service;

import com.waxside.dto.CartItemRequest;
import com.waxside.dto.CheckoutRequest;
import com.waxside.dto.OrderResponse;
import com.waxside.entity.*;
import com.waxside.exception.InsufficientStockException;
import com.waxside.exception.ResourceNotFoundException;
import com.waxside.repository.OrderRepository;
import com.waxside.repository.ProductRepository;
import com.waxside.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class OrderService {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    /**
     * Checkout in ONE database transaction:
     * 1. lock each product row (SELECT ... FOR UPDATE),
     * 2. verify stock, 3. decrease stock, 4. save the order with price snapshots.
     * If any record is short, an exception rolls back everything, so no stock is lost.
     */
    @Transactional
    public OrderResponse checkout(Long userId, CheckoutRequest req) {
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User", userId));

        // Merge duplicate lines and sort by id so concurrent checkouts lock rows in the same order (no deadlock).
        Map<Long, Integer> wanted = new TreeMap<>();
        for (CartItemRequest item : req.items()) {
            wanted.merge(item.productId(), item.quantity(), Integer::sum);
        }

        Order order = new Order();
        order.setUser(user);
        order.setOrderNumber(newOrderNumber());
        order.setStatus(OrderStatus.CONFIRMED);
        order.setShippingAddress(req.shippingAddress());

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> e : wanted.entrySet()) {
            Product product = productRepository.findByIdForUpdate(e.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Record", e.getKey()));
            int qty = e.getValue();
            if (!product.hasStock(qty)) {
                throw new InsufficientStockException(product.getId(),
                        product.getArtist() + " - " + product.getTitle(), qty, product.getStock());
            }
            product.decreaseStock(qty); // dirty checking -> UPDATE products SET stock = ...
            OrderItem line = new OrderItem(product, qty);
            order.addItem(line);
            total = total.add(line.getLineTotal());
        }
        order.setTotalAmount(total);
        return DtoMapper.toOrder(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> historyFor(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(DtoMapper::toOrder)
                .toList();
    }

    public static String newOrderNumber() {
        StringBuilder sb = new StringBuilder("WX-")
                .append(LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd")))
                .append('-');
        for (int i = 0; i < 5; i++) sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        return sb.toString();
    }
}
