package com.waxside.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** A vinyl record for sale. */
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String artist;

    @Column(nullable = false, length = 150)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Genre genre;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stock;

    @Column(name = "release_year", nullable = false)
    private Integer releaseYear;

    /** e.g. LP, 2LP Deluxe, Limited Color */
    @Column(nullable = false, length = 40)
    private String pressing;

    /** e.g. Mint / Sealed */
    @Column(name = "condition_grade", nullable = false, length = 40)
    private String conditionGrade;

    /** e.g. 33 RPM */
    @Column(nullable = false, length = 15)
    private String rpm;

    @Column(name = "catalog_number", length = 30)
    private String catalogNumber;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", length = 300)
    private String imageUrl;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "product_tracks", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "track_position")
    private List<Track> tracklist = new ArrayList<>();

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Version
    private Long version;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    /** Domain rule: stock can never go below zero. */
    public boolean hasStock(int quantity) {
        return stock != null && stock >= quantity;
    }

    public void decreaseStock(int quantity) {
        this.stock = this.stock - quantity;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getArtist() { return artist; }
    public void setArtist(String artist) { this.artist = artist; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public Genre getGenre() { return genre; }
    public void setGenre(Genre genre) { this.genre = genre; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public Integer getReleaseYear() { return releaseYear; }
    public void setReleaseYear(Integer releaseYear) { this.releaseYear = releaseYear; }
    public String getPressing() { return pressing; }
    public void setPressing(String pressing) { this.pressing = pressing; }
    public String getConditionGrade() { return conditionGrade; }
    public void setConditionGrade(String conditionGrade) { this.conditionGrade = conditionGrade; }
    public String getRpm() { return rpm; }
    public void setRpm(String rpm) { this.rpm = rpm; }
    public String getCatalogNumber() { return catalogNumber; }
    public void setCatalogNumber(String catalogNumber) { this.catalogNumber = catalogNumber; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public List<Track> getTracklist() { return tracklist; }
    public void setTracklist(List<Track> tracklist) { this.tracklist = tracklist; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public Long getVersion() { return version; }
}
