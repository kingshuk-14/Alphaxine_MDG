package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_page_permission", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "page_name"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserPagePermission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "page_name", nullable = false)
    private String pageName;

    @Column(name = "access_level", nullable = false)
    private String accessLevel; // 'USE', 'READ_ONLY', 'HIDDEN'

    @Column(name = "filters")
    private String filters; // e.g. "BOM,MATERIAL"
}
