## Summary
This document provides an overview of the automated testing framework I developed for the project, including the overall structure, the testing strategy, and the approach I followed.

## Framework Overview
For this project, I used Playwright as the core automation tool due to its powerful browser automation capabilities and support for modern web apps. The framework is designed with maintainability and scalability in mind, using data-test attributes for reliable selectors and clear, reusable code patterns.

## Structure
Tests folder: Contains all the test scripts grouped logically by feature (e.g., Inventory, Cart, Checkout, Login).

Utils/helpers folder: Holds reusable helper functions such as the login function to avoid code duplication.

Playwright configuration file: Manages global settings such as browser options, GitHub Actions Integration, and reporting.

Selectors: Each test uses data-test attributes as selectors to make tests more stable and easier to maintain.

## Testing Strategy
### Scenario Planning
Before writing any code, I shortly did manual testing and after, I carefully thought through the user scenarios to cover the most critical paths, edge cases and possible bugs. This helped me understand the flows clearly and plan the test cases effectively.

### Test Development
After outlining the scenarios, I started writing the tests step by step. Each test focuses on a specific functionality, such as login, adding/removing items from the cart, sorting/filtering products, and completing the checkout flow.

### Assertions and Validation
For each test, I included clear assertions to verify the expected behavior. This includes checking URL navigation, UI element visibility, text content, and handling error popups or dialogs.

### Error Handling, Edge Cases, Bug Hunt
I added tests for error scenarios such as login failures and filtering errors for certain users. Some of my tests also catch bugs.

### Reusable Components
To keep the code clean and maintainable, common actions (like logging in) are extracted into helper functions.

## Conclusion
This framework provides a solid foundation for automated UI testing of the application. It ensures coverage of core user flows and UI validation with clear and maintainable code. Moving forward, this setup can be extended with more tests.

## Assumptions, Limitations, and Skipped Cases
While working on this project, I made some assumptions and faced a few limitations which affected the scope of my testing.

### Assumptions:

I assumed that the data-test attributes used for selectors are stable and consistent across different parts of the app, which helped me create reliable tests.

I focused mainly on the core user flows such as login, inventory browsing, cart operations, filtering, and checkout.

### Limitations:

Due to the nature of the web application and how the API is integrated, I faced limitations with API testing. There were no backend API calls existing for this web application, which caused some struggles to mock the API requests and intercept them.

### Skipped Cases:

I did not cover testing for adding all items to the cart, adding non-existing items directly to the cart , wrong images loading for items which were bugs that I detected while manual testing.

Ideally, I would have liked to test all user types (standard user, problem user, error user...) across all scenarios for full coverage, but due to time constraints, I focused mainly on the standard user and some critical error users.

Despite these limitations, I believe the tests cover the main functional flows and key error handling paths to provide good confidence in the application quality.