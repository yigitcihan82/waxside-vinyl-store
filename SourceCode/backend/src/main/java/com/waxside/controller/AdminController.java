package com.waxside.controller;

import com.waxside.dto.*;
import com.waxside.security.UserPrincipal;
import com.waxside.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/** Admin panel API. Protected twice: SecurityConfig (/api/admin/**) and @PreAuthorize. */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ProductService productService;
    private final QuestionService questionService;
    private final FileStorageService fileStorageService;
    private final AdminService adminService;

    public AdminController(ProductService productService, QuestionService questionService,
                           FileStorageService fileStorageService, AdminService adminService) {
        this.productService = productService;
        this.questionService = questionService;
        this.fileStorageService = fileStorageService;
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public AdminStatsResponse stats() {
        return adminService.stats();
    }

    // ---------- Tab 1: Add Product ----------
    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@Valid @RequestBody ProductRequest request) {
        return productService.create(request);
    }

    @PostMapping(value = "/uploads", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public UploadResponse upload(@RequestParam("file") MultipartFile file) {
        String url = fileStorageService.storeCover(file);
        return new UploadResponse(url, url.substring(url.lastIndexOf('/') + 1), file.getSize());
    }

    // ---------- Tab 2: Manage Stock ----------
    @GetMapping("/products")
    public List<ProductResponse> allProducts(@RequestParam(required = false) String q,
                                             @RequestParam(required = false) String sort) {
        return productService.search(q, null, null, false, sort == null ? "artist" : sort);
    }

    @PutMapping("/products/{id}/stock")
    public ProductResponse updateStock(@PathVariable Long id, @Valid @RequestBody StockUpdateRequest request) {
        return productService.updateStock(id, request);
    }

    @DeleteMapping("/products/{id}")
    public MessageResponse delete(@PathVariable Long id) {
        productService.delete(id);
        return new MessageResponse("Record deleted");
    }

    // ---------- Tab 3: User Messages (Q&A) ----------
    @GetMapping("/questions")
    public List<QuestionResponse> questions(@RequestParam(defaultValue = "ALL") String status) {
        return questionService.inbox(status);
    }

    @PutMapping("/questions/{id}/answer")
    public QuestionResponse answer(@PathVariable Long id,
                                   @AuthenticationPrincipal UserPrincipal principal,
                                   @Valid @RequestBody AnswerRequest request) {
        return questionService.answer(id, principal.getId(), request);
    }
}
