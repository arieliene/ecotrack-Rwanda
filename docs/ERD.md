# Database ERD

```mermaid
erDiagram
    USERS ||--o{ WASTE_REPORTS : creates
    ZONES ||--o{ WASTE_REPORTS : contains
    WASTE_REPORTS ||--o| COLLECTION_TASKS : has
    USERS o|--o{ COLLECTION_TASKS : assigned_to

    USERS {
        integer id PK
        text name
        text email UK
        text password_hash
        text role
        text created_at
        text updated_at
    }
    ZONES {
        integer id PK
        text name UK
        text sector
        text district
        text description
        text created_at
        text updated_at
    }
    WASTE_REPORTS {
        integer id PK
        integer reporter_id FK
        integer zone_id FK
        text category
        text description
        text location
        text status
        text priority
        text image_url
        text created_at
        text updated_at
    }
    COLLECTION_TASKS {
        integer id PK
        integer report_id FK UK
        integer collector_id FK
        text scheduled_at
        text completed_at
        text status
        text notes
        text created_at
        text updated_at
    }
```
