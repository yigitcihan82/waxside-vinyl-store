package com.waxside.exception;

public class InsufficientStockException extends RuntimeException {

    private final Long productId;
    private final int available;

    public InsufficientStockException(Long productId, String productName, int requested, int available) {
        super(available == 0
                ? "\"" + productName + "\" is sold out."
                : "Only " + available + " copies of \"" + productName + "\" left, you requested " + requested + ".");
        this.productId = productId;
        this.available = available;
    }

    public Long getProductId() { return productId; }
    public int getAvailable() { return available; }
}
