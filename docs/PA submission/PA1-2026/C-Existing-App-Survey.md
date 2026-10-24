# C - Existing App Survey
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

**Project name:** PawLink

## 1. Survey Purpose and Scope
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

This survey examines three currently available pet-adoption services in Vietnam: PetMatch, Hanoi Pet Adoption, and Sân Nhà Nhiều Chó. The survey focuses on their key screens, discovery tools, pet profiles, adoption workflows, and UI/UX patterns. The findings are compared with the latest PawLink project proposal to identify useful design patterns and opportunities for differentiation.

The screenshots represent the public user-facing screens available at the time of the survey. When a feature was not visible on those screens, it is described as **not observed in the surveyed public flow** rather than assumed not to exist.

## 2. PetMatch
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

**Platform:** Responsive website with important actions continuing in a mobile application  
**Source:** [PetMatch](https://petmatch.vn/en)  
**Accessed:** 23 October 2026

PetMatch is a pet-adoption and pet-identity platform. Visitors can browse public pet listings and profiles on its website. An account in the mobile application is required to save pets or send an adoption request. According to PetMatch's published process, the requester provides information about their living situation, the poster reviews the request, and the two parties meet before deciding.

### 2.1 Key Features and User Flow
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

- The adoption catalogue uses image-led cards with the pet's name, species, age, and location.
- Species tabs let users quickly switch among all pets, dogs, and cats.
- Selecting a card opens a detailed profile with a photo gallery and structured information such as breed, age, sex, city, vaccination, and deworming status.
- A QR code and call-to-action direct the user to the mobile application to contact the poster or continue the adoption process.

![PetMatch adoption catalogue with species tabs and pet cards](./assets/01-petmatch-list.png)

*Figure C1. PetMatch adoption catalogue. A user selects a species tab, scans photo-based cards, and opens a card to view the pet's details.*

![PetMatch pet profile with health badges and app hand-off](./assets/02-petmatch-profile.png)

*Figure C2. PetMatch pet profile. The screen groups identity and health information into readable badges, while the QR code transfers the user to the mobile application for contact and adoption actions.*

### 2.2 Design Lessons for PawLink
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

PetMatch demonstrates strong visual scanning through consistent cards and a clear hierarchy on the detail page. PawLink can adopt its image-led catalogue, compact fact labels, and visible health indicators. However, PawLink will keep discovery, application submission, appointment coordination, and request tracking in one responsive web experience instead of requiring an app hand-off.

## 3. Hanoi Pet Adoption
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

**Platform:** Website  
**Source:** [Hanoi Pet Adoption](https://hanoipetadoption.com/vi/nhan-nuoi)  
**Accessed:** 23 October 2026

Hanoi Pet Adoption is a rescue organisation whose website provides adoption guidance, eligibility conditions, and searchable pet records. Its public adoption flow is human-led and includes direct contact with a volunteer and an interview.

### 3.1 Key Features and User Flow
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

- The adoption page explains a five-step process: find a pet on the website, contact the assigned volunteer, attend an interview, prepare the home and documents, and provide updates after adoption. The first step is browsing pets, so the page does not imply that every process step happens before choosing one.
- Eligibility rules are placed near the process description so users can understand expectations early.
- Search controls include species, gender, age, sterilisation, colour, and pet name, code, or chip number.
- Result cards use a photo and compact facts such as gender, age, and vaccination status to support initial screening.

![Hanoi Pet Adoption process and eligibility conditions](./assets/03-hpa-adoption-process.png)

*Figure C3. Hanoi Pet Adoption process and eligibility screen. The page presents readiness guidance, eligibility conditions, and the five steps, beginning with finding a pet on the website and then contacting a volunteer.*

![Hanoi Pet Adoption search controls and pet results](./assets/04-hpa-search.png)

*Figure C4. Hanoi Pet Adoption search screen. Users combine several filters or enter a pet identifier, then review result cards containing core demographic and health information.*

### 3.2 Design Lessons for PawLink
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The visible process and eligibility rules set expectations before a user makes a commitment. PawLink should similarly present shelter-specific policies, required information, mandatory visit rules, and handover guidance before application submission. PawLink will additionally record the application in the system, show its status to the user, and support structured requests for additional information instead of relying only on separate messages.

## 4. Sân Nhà Nhiều Chó
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

**Platform:** Website  
**Source:** [Sân Nhà Nhiều Chó](https://sannhanhieucho.com/collections/all)  
**Accessed:** 23 October 2026

Sân Nhà Nhiều Chó is a rescue organisation whose website includes animals seeking homes and information about rescue cases. Its catalogue and profiles expose detailed rescue and adoption information.

### 4.1 Key Features and User Flow
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

- The catalogue provides filters for age, sex, weight, breed, and adoption status, with categories for dogs, cats, and other animals.
- Cards show a pet code and structured facts such as sex, age, weight, health status, adoption readiness, and intake year.
- Selecting a pet opens a profile that repeats the key facts beside clear adoption and question buttons.
- The profile continues with the animal's intake or rescue story, giving users context beyond numerical attributes.

![Sân Nhà Nhiều Chó catalogue and filters](./assets/05-snnc-list-filter.png)

*Figure C5. Sân Nhà Nhiều Chó catalogue. Users narrow the list with domain-specific filters and can see adoption readiness before opening a profile.*

![Sân Nhà Nhiều Chó pet profile](./assets/06-snnc-profile.png)

*Figure C6. Sân Nhà Nhiều Chó pet profile. Structured pet data appears beside prominent adoption and enquiry actions, followed by the animal's background story.*

### 4.2 Design Lessons for PawLink
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

The detailed filters and explicit adoption status help users judge suitability before opening a profile. PawLink can use the same principle by showing a compact set of recorded attributes on catalogue cards and more information on the profile. PawLink will also distinguish a shelter's internal pet record from its public listing so a newly received or not-yet-ready animal is not automatically advertised for adoption.

## 5. Comparison
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

### 5.1 Features the Existing Apps Have in Common
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Nguyễn Đức Nguyên | **Edited by:** Phạm Thái Minh

All three services use pet photos as the primary discovery cue and separate the catalogue from the individual pet profile. They present structured facts before asking the user to act, provide at least one way to narrow or categorise pets, and connect the pet profile to an adoption, contact, or enquiry action. Health information and adoption readiness appear repeatedly, although their format and level of detail differ.

### 5.2 What PawLink Will Do Differently or Better
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Phạm Thái Minh | **Edited by:** Trịnh Tấn Phát

PawLink will combine the following functions from the latest project proposal in one responsive web application:

1. **One responsive web workflow:** Users can discover pets, submit and track requests, exchange requested information, and coordinate appointments without being required to install a native application.
2. **Participating-shelter structure:** Each shelter has its own profile, policies, authorised staff, pet records, listings, and requests within the same platform.
3. **Traceable adoption applications:** Users can see application status and withdraw while their application is non-terminal. Staff can request more information, approve or reject applications, and ensure that only one application holds a pet in an active adoption process at a time.
4. **Structured animal intake:** Owner Surrender and Found Animal are handled as explicit request types. Acceptance does not automatically mean the animal was received; receipt is recorded only after the physical handover is confirmed.
5. **Appointment coordination:** Adoption visits and intake handovers have their own scheduling actions and status, kept separate from the associated request status to avoid ambiguity.
6. **Controlled publication:** Internal pet records and public listings are separate, preventing unavailable or not-yet-ready animals from appearing as adoptable.
7. **Explainable AI matching:** Users describe their home, preferences, and care constraints in natural language. PawLink filters unavailable pets, ranks candidates using recorded attributes, explains the fit, and identifies missing information rather than inventing facts. AI provides recommendations only; shelter staff retain all adoption decisions.

The survey covers the visible public flows of the three services; it does not claim that they lack unobserved internal processes. PawLink's difference is the combination of the functions above in the agreed project scope.

### 5.3 UI/UX Patterns PawLink Plans to Adopt
**Performed by:** Đàng Trung Hiện | **Reviewed by:** Trịnh Tấn Phát | **Edited by:** Nguyễn Đức Nguyên

- From **PetMatch**: image-led pet cards, species tabs, a clear detail-page hierarchy, and compact health badges.
- From **Hanoi Pet Adoption**: process guidance and eligibility or policy information shown before the user submits an application.
- From **Sân Nhà Nhiều Chó**: domain-specific filters, explicit availability status, structured facts, and the use of a rescue or intake story as supporting context.
- Across all three: consistent cards, readable labels, strong pet photography, and a clear adoption or enquiry action on each profile.
