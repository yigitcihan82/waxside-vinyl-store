package com.waxside.controller;

import com.waxside.dto.ProductResponse;
import com.waxside.dto.QuestionRequest;
import com.waxside.dto.QuestionResponse;
import com.waxside.security.UserPrincipal;
import com.waxside.service.ProductService;
import com.waxside.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Public catalogue + product Q&A. */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final QuestionService questionService;

    public ProductController(ProductService productService, QuestionService questionService) {
        this.productService = productService;
        this.questionService = questionService;
    }

    @GetMapping
    public List<ProductResponse> list(@RequestParam(required = false) String q,
                                      @RequestParam(required = false) String genre,
                                      @RequestParam(required = false) String pressing,
                                      @RequestParam(defaultValue = "false") boolean inStock,
                                      @RequestParam(required = false) String sort) {
        return productService.search(q, genre, pressing, inStock, sort);
    }

    @GetMapping("/pressings")
    public List<String> pressings() {
        return productService.pressings();
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.getById(id);
    }

    @GetMapping("/{id}/questions")
    public List<QuestionResponse> questions(@PathVariable Long id) {
        return questionService.forProduct(id);
    }

    @PostMapping("/{id}/questions")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("isAuthenticated()")
    public QuestionResponse ask(@PathVariable Long id,
                                @AuthenticationPrincipal UserPrincipal principal,
                                @Valid @RequestBody QuestionRequest request) {
        return questionService.ask(id, principal.getId(), request);
    }
}
