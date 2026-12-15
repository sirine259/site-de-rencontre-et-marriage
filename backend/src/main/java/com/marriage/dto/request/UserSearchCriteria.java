package com.marriage.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchCriteria {

    private Integer minAge;
    private Integer maxAge;
    private String religion;
    private String caste;
    private String city;
    private String state;
    private String education;
    private String occupation;
    private String income;
    private int page;
    private int size;
}
