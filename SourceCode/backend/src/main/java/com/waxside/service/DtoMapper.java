package com.waxside.service;

import com.waxside.dto.*;
import com.waxside.entity.*;

import java.util.List;

/** Converts entities to response DTOs so entities never leave the service layer. */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserResponse toUser(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name(), u.getCreatedAt());
    }

    public static ProductResponse toProduct(Product p) {
        List<TrackDto> tracks = p.getTracklist().stream()
                .map(t -> new TrackDto(t.getTitle(), t.getDuration()))
                .toList();
        return new ProductResponse(p.getId(), p.getArtist(), p.getTitle(), p.getGenre().name(), p.getPrice(),
                p.getStock(), p.getReleaseYear(), p.getPressing(), p.getConditionGrade(), p.getRpm(),
                p.getCatalogNumber(), p.getDescription(), p.getImageUrl(), tracks, p.getCreatedAt());
    }

    /** Lighter version for the catalogue grid: no tracklist (avoids loading the collection). */
    public static ProductResponse toProductSummary(Product p) {
        return new ProductResponse(p.getId(), p.getArtist(), p.getTitle(), p.getGenre().name(), p.getPrice(),
                p.getStock(), p.getReleaseYear(), p.getPressing(), p.getConditionGrade(), p.getRpm(),
                p.getCatalogNumber(), null, p.getImageUrl(), List.of(), p.getCreatedAt());
    }

    public static OrderResponse toOrder(Order o) {
        List<OrderItemResponse> items = o.getItems().stream()
                .map(i -> new OrderItemResponse(i.getProduct().getId(), i.getProductArtist(), i.getProductTitle(),
                        i.getProduct().getImageUrl(), i.getQuantity(), i.getUnitPrice(), i.getLineTotal()))
                .toList();
        int count = o.getItems().stream().mapToInt(OrderItem::getQuantity).sum();
        return new OrderResponse(o.getId(), o.getOrderNumber(), o.getCreatedAt(), o.getStatus().name(),
                o.getTotalAmount(), count, o.getShippingAddress(), items);
    }

    public static QuestionResponse toQuestion(Question q) {
        return new QuestionResponse(q.getId(), q.getProduct().getId(), q.getProduct().getArtist(),
                q.getProduct().getTitle(), maskName(q.getUser().getFullName()), q.getQuestionText(),
                q.getAnswerText(), q.isAnswered() ? "ANSWERED" : "PENDING", q.getCreatedAt(), q.getAnsweredAt());
    }

    /** "Demo Listener" -> "Demo L." to keep customers semi-anonymous on public pages. */
    static String maskName(String fullName) {
        if (fullName == null || fullName.isBlank()) return "Customer";
        String[] parts = fullName.trim().split("\\s+");
        return parts.length == 1 ? parts[0] : parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }
}
