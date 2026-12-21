package com.waxside.controller;

import com.waxside.dto.CheckoutRequest;
import com.waxside.dto.OrderResponse;
import com.waxside.security.UserPrincipal;
import com.waxside.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@PreAuthorize("isAuthenticated()")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /** Checkout: creates the order and decreases stock. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse checkout(@AuthenticationPrincipal UserPrincipal principal,
                                  @Valid @RequestBody CheckoutRequest request) {
        return orderService.checkout(principal.getId(), request);
    }

    /** Transaction history of the logged-in user only (user id comes from the JWT, not the URL). */
    @GetMapping("/me")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.historyFor(principal.getId());
    }
}
