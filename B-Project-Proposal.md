# B - Project Proposal
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

**Project name:** PawLink

## 1. Introduction
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

PawLink is a responsive web application that connects people who want to adopt pets, or who need to request shelter intake for an animal, with participating shelters. It brings pet discovery, adoption applications, animal intake requests, appointment coordination, and shelter-managed pet records into one place, while AI-powered matching helps users find available pets that fit their stated needs and care constraints.

## 2. Target Users and Environments
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

**User:** People who want to discover and adopt a pet, or who need to request shelter intake for an animal through Owner Surrender or Found Animal. Users can browse public information, submit and track their own requests, coordinate appointments, and use AI matching.

**Shelter Staff:** Authorized staff members or volunteers associated with a shelter. They manage that shelter's pet records and public listings, review adoption and intake requests, coordinate appointments, and record visit and handover outcomes.

**Environment:** PawLink is planned as a responsive web application for modern desktop and mobile browsers. It is intended for modern browsers on Windows, macOS, or Linux desktops and Android or iOS phones and tablets; a native mobile application is not part of the MVP.

## 3. Key Features
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

### 3.1 Authentication and Role-Based Access Control
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

Users can register, sign in, and sign out, while Shelter Staff accounts are pre-created or issued by invitation. Role-based permissions protect private request data and restrict staff actions to the shelter they are authorized to manage.

### 3.2 Pet Discovery
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Users can browse public pet listings, search by keyword, apply filters, and view detailed pet information. A pet appears in public discovery and AI results only when its listing is `Published` and its availability is `Available`; pets that are `On Hold`, `Adopted`, not ready, or unpublished are hidden from public pages and cannot receive new applications. Users who have already applied can view only their own request and status in a private dashboard.

### 3.3 Shelter Profiles and Adoption Policies
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

Users can view shelter profiles, contact and location information, and published adoption or intake policies. This helps users understand a shelter and its process before submitting an adoption or intake request.

### 3.4 Shelter Listing Management
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Authorized Shelter Staff can create and update internal pet records, maintain recorded pet attributes, and publish or hide public listings. Separating internal records from public listings prevents a newly received or not-yet-ready animal from automatically appearing as available for adoption.

### 3.5 Adoption Application Management
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

Users can submit and track adoption applications, provide requested information, and withdraw from any non-terminal status; `Rejected`, `Closed`, `Withdrawn`, and `Completed` are terminal. Shelter Staff review applications, request information, and manage competing requests so only one application can hold a Pet at a time; withdrawing the holder cancels linked `Pending Confirmation` or `Confirmed` appointments, releases the Pet if eligible, and returns waitlisted applications to staff review. Late withdrawal remains possible in the system; any shelter policy about it must be disclosed before submission and cannot block the withdrawal action.

### 3.6 Animal Intake and Surrender
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Users can submit an intake request for either an Owner Surrender or a Found Animal and track the request while the shelter reviews it. Shelter Staff can request more information, decline the request, or accept it for a handover at the shelter; the system records the animal as received only after the physical handover is confirmed.

### 3.7 Visit and Handover Coordination
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

Users and Shelter Staff can schedule, confirm, reschedule, decline, or cancel Adoption Visit, Adoption Handover, and Intake Handover appointments linked to requests. Declining a proposed time is distinct from cancelling it; proposing another time creates a new `Pending Confirmation` appointment and preserves the old record, while cancelling or recording a no-show leaves the request unchanged. When a request ends, linked pending or confirmed appointments are cancelled and the parties are notified; the MVP requires an adoption visit before handover and coordinates intake handover at the shelter.

### 3.8 AI-Powered Pet Matching
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

Users can describe their living environment, preferences, and care constraints in natural language, and an LLM interprets those needs before matching them against recorded pet attributes. The feature presents available candidates with explanations grounded in existing data and identifies important unknowns instead of inventing pet characteristics.

### 3.9 Adoption Guidance and FAQs
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Phạm Thái Minh

Users can read prepared guidance about the adoption process, required information, mandatory visits, handovers, and request tracking. A curated FAQ gives consistent answers to common procedural questions without requiring a separate chatbot in the MVP.

## 4. AI Feature: Natural-Language Pet Matching
**Performed by:** Nguyễn Đức Nguyên | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

PawLink uses a Large Language Model (LLM) to interpret a user's natural-language description and turn it into structured criteria, such as preferred species, housing context, activity level, temperament, and care constraints. The backend first limits candidates to listings that are `Published` and pets that are `Available`, then applies required constraints and ranks eligible candidates using recorded pet attributes; the LLM explains results using information retrieved from the system.

This lets users describe their needs in their own words instead of knowing every search filter in advance. When pet information is missing or no suitable candidates are found, PawLink explains the limitation rather than inventing characteristics, and AI recommendations do not approve or reject adoption applications.
