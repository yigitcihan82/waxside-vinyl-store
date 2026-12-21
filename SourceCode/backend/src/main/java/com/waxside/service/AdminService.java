package com.waxside.service;

import com.waxside.dto.AdminStatsResponse;
import com.waxside.entity.Product;
import com.waxside.repository.OrderRepository;
import com.waxside.repository.ProductRepository;
import com.waxside.repository.QuestionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final QuestionRepository questionRepository;
    private final OrderRepository orderRepository;

    public AdminService(ProductRepository productRepository, QuestionRepository questionRepository,
                        OrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.questionRepository = questionRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        List<Product> all = productRepository.findAll();
        long low = all.stream().filter(p -> p.getStock() > 0 && p.getStock() <= ProductService.LOW_STOCK_THRESHOLD).count();
        long out = all.stream().filter(p -> p.getStock() == 0).count();
        return new AdminStatsResponse(all.size(), low, out, questionRepository.countByAnswerTextIsNull(),
                orderRepository.count());
    }
}
