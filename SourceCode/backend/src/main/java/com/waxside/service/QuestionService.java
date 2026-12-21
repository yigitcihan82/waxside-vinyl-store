package com.waxside.service;

import com.waxside.dto.AnswerRequest;
import com.waxside.dto.QuestionRequest;
import com.waxside.dto.QuestionResponse;
import com.waxside.entity.Product;
import com.waxside.entity.Question;
import com.waxside.entity.User;
import com.waxside.exception.ResourceNotFoundException;
import com.waxside.repository.QuestionRepository;
import com.waxside.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public QuestionService(QuestionRepository questionRepository, UserRepository userRepository,
                           ProductService productService) {
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> forProduct(Long productId) {
        productService.findEntity(productId); // 404 if the record does not exist
        return questionRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(DtoMapper::toQuestion)
                .toList();
    }

    @Transactional
    public QuestionResponse ask(Long productId, Long userId, QuestionRequest req) {
        Product product = productService.findEntity(productId);
        User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User", userId));
        Question q = new Question();
        q.setProduct(product);
        q.setUser(user);
        q.setQuestionText(req.question().trim());
        return DtoMapper.toQuestion(questionRepository.save(q));
    }

    /** Admin inbox: filter = ALL | PENDING | ANSWERED. Pending ones always come first. */
    @Transactional(readOnly = true)
    public List<QuestionResponse> inbox(String filter) {
        return questionRepository.findAllForInbox().stream()
                .filter(q -> switch (filter == null ? "ALL" : filter.toUpperCase()) {
                    case "PENDING" -> !q.isAnswered();
                    case "ANSWERED" -> q.isAnswered();
                    default -> true;
                })
                .map(DtoMapper::toQuestion)
                .toList();
    }

    @Transactional
    public QuestionResponse answer(Long questionId, Long adminId, AnswerRequest req) {
        Question q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question", questionId));
        User admin = userRepository.findById(adminId).orElseThrow(() -> new ResourceNotFoundException("User", adminId));
        q.setAnswerText(req.answer().trim());
        q.setAnsweredBy(admin);
        q.setAnsweredAt(LocalDateTime.now());
        return DtoMapper.toQuestion(q);
    }
}
