package com.campusconnect.dto;

public class AiSource {

    private String name;
    private String source;
    private String category;
    private Integer pageStart;
    private Integer pageEnd;
    private Double score;

    public AiSource() {
    }

    public AiSource(
            String name,
            String source,
            String category,
            Integer pageStart,
            Integer pageEnd,
            Double score) {

        this.name = name;
        this.source = source;
        this.category = category;
        this.pageStart = pageStart;
        this.pageEnd = pageEnd;
        this.score = score;
    }

    public String getName() {
        return name;
    }

    public String getSource() {
        return source;
    }

    public String getCategory() {
        return category;
    }

    public Integer getPageStart() {
        return pageStart;
    }

    public Integer getPageEnd() {
        return pageEnd;
    }

    public Double getScore() {
        return score;
    }
}