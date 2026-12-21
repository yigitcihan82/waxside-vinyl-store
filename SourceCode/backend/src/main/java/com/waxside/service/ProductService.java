package com.waxside.service;

import com.waxside.dto.ProductRequest;
import com.waxside.dto.ProductResponse;
import com.waxside.dto.StockUpdateRequest;
import com.waxside.dto.TrackDto;
import com.waxside.entity.Genre;
import com.waxside.entity.Product;
import com.waxside.entity.Track;
import com.waxside.exception.BadRequestException;
import com.waxside.exception.ResourceNotFoundException;
import com.waxside.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ProductService {

    public static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /** Catalogue search: free text + genre + pressing filters, with sorting. */
    @Transactional(readOnly = true)
    public List<ProductResponse> search(String q, String genre, String pressing, boolean inStockOnly, String sort) {
        Specification<Product> spec = Specification.where(null);

        if (StringUtils.hasText(q)) {
            String like = "%" + q.trim().toLowerCase(Locale.ROOT) + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("artist")), like),
                    cb.like(cb.lower(root.get("title")), like),
                    cb.like(cb.lower(root.get("catalogNumber")), like)));
        }
        if (StringUtils.hasText(genre) && !"ALL".equalsIgnoreCase(genre)) {
            Genre g = parseGenre(genre);
            spec = spec.and((root, query, cb) -> cb.equal(root.get("genre"), g));
        }
        if (StringUtils.hasText(pressing) && !"ALL".equalsIgnoreCase(pressing)) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("pressing"), pressing));
        }
        if (inStockOnly) {
            spec = spec.and((root, query, cb) -> cb.greaterThan(root.get("stock"), 0));
        }

        return productRepository.findAll(spec, toSort(sort)).stream()
                .map(DtoMapper::toProductSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        return DtoMapper.toProduct(findEntity(id));
    }

    @Transactional(readOnly = true)
    public List<String> pressings() {
        return productRepository.findDistinctPressings();
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Product p = new Product();
        p.setArtist(req.artist().trim());
        p.setTitle(req.title().trim());
        p.setGenre(parseGenre(req.genre()));
        p.setPrice(req.price());
        p.setStock(req.stock());
        p.setReleaseYear(req.releaseYear());
        p.setPressing(req.pressing().trim());
        p.setConditionGrade(req.conditionGrade().trim());
        p.setRpm(req.rpm().trim());
        p.setCatalogNumber(StringUtils.hasText(req.catalogNumber())
                ? req.catalogNumber().trim().toUpperCase(Locale.ROOT)
                : null);
        p.setDescription(req.description());
        p.setImageUrl(StringUtils.hasText(req.imageUrl()) ? req.imageUrl().trim() : null);
        p.setTracklist(toTracks(req.tracklist()));
        Product saved = productRepository.save(p);
        if (saved.getCatalogNumber() == null) {
            saved.setCatalogNumber(String.format("WX-%s-%03d", saved.getGenre() == Genre.RAP ? "RP" : "RB", saved.getId()));
        }
        return DtoMapper.toProduct(saved);
    }

    /** Admin "Manage Stock": sets the absolute stock value. */
    @Transactional
    public ProductResponse updateStock(Long id, StockUpdateRequest req) {
        Product p = findEntity(id);
        p.setStock(req.stock());
        return DtoMapper.toProductSummary(p);
    }

    @Transactional
    public void delete(Long id) {
        Product p = findEntity(id);
        try {
            productRepository.delete(p);
            productRepository.flush();
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            throw new BadRequestException("This record already has orders or questions; set its stock to 0 instead.");
        }
    }

    Product findEntity(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Record", id));
    }

    private static Genre parseGenre(String value) {
        String v = value.trim().toUpperCase(Locale.ROOT).replace("&", "N");
        try {
            return Genre.valueOf(v);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Unknown genre: " + value + " (use RAP or RNB)");
        }
    }

    private static List<Track> toTracks(List<TrackDto> dtos) {
        List<Track> tracks = new ArrayList<>();
        if (dtos != null) {
            dtos.stream()
                    .filter(t -> StringUtils.hasText(t.title()))
                    .forEach(t -> tracks.add(new Track(t.title().trim(),
                            StringUtils.hasText(t.duration()) ? t.duration().trim() : null)));
        }
        return tracks;
    }

    private static Sort toSort(String sort) {
        if (sort == null) return Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by("id"));
        return switch (sort) {
            case "price_asc" -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "year_desc" -> Sort.by("releaseYear").descending();
            case "artist" -> Sort.by("artist").ascending().and(Sort.by("title"));
            case "stock_asc" -> Sort.by("stock").ascending();
            default -> Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by("id"));
        };
    }
}
