package com.waxside.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** One row of a record's tracklist (stored in the product_tracks table). */
@Embeddable
public class Track {

    @Column(name = "title", nullable = false, length = 150)
    private String title;

    @Column(name = "duration", length = 10)
    private String duration;

    public Track() {
    }

    public Track(String title, String duration) {
        this.title = title;
        this.duration = duration;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }
}
