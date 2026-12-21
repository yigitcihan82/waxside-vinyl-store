package com.waxside.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CheckoutRequest(
        @NotEmpty(message = "Your cart is empty") @Valid List<CartItemRequest> items,
        @Size(max = 255, message = "Address is too long") String shippingAddress
) {
}
