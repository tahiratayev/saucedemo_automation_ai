# SauceDemo Checkout Test Plan

## Overview
This test plan covers the checkout workflow for the SauceDemo e-commerce application as described in user story SCRUM-101. The goal is to validate the cart review, checkout information entry, order overview, order completion, and error handling.

## Application Information
- Application URL: https://www.saucedemo.com
- Test credentials:
  - Username: standard_user
  - Password: secret_sauce

## Test Scenarios

### 1. Checkout Happy Path
**Test Case:** Verify successful checkout flow from product selection through order confirmation.

**Preconditions:** User is logged in and items are added to the cart.

**Steps:**
1. Log in with standard_user / secret_sauce.
2. Add at least one product to the cart.
3. Open the cart page.
4. Verify that the selected item appears with correct name, description, price, and quantity.
5. Click "Checkout".
6. Enter valid checkout information: First Name, Last Name, Zip/Postal Code.
7. Click "Continue".
8. On the overview page, verify item summary, payment info, shipping info, subtotal, tax, and total.
9. Click "Finish".
10. Verify the order confirmation page and "Back Home" button.

**Expected Results:**
- Cart page shows added product details and total price.
- Checkout information page displays mandatory form fields.
- Overview page shows order details and pricing summary.
- Confirmation page displays success message and back-to-products navigation.

**Test Data:**
- Product: any available product
- Name: Test
- Surname: User
- Zip: 90210

### 2. Mandatory Field Validation
**Test Case:** Verify that checkout information fields are required.

**Preconditions:** User is logged in and cart contains items.

**Steps:**
1. Log in with standard_user / secret_sauce.
2. Add product(s) to the cart.
3. Open cart and click "Checkout".
4. Leave First Name empty, fill Last Name and Zip.
5. Click "Continue" and capture the validation error.
6. Repeat leaving Last Name empty.
7. Repeat leaving Zip/Postal Code empty.

**Expected Results:**
- The application shows an error for empty First Name.
- The application shows an error for empty Last Name.
- The application shows an error for empty Zip/Postal Code.
- User cannot continue until all required fields are completed.

**Test Data:**
- Name: ""
- Last Name: "User"
- Zip: "90210"

### 3. Invalid Field Input Validation
**Test Case:** Verify validation behavior for invalid checkout information.

**Preconditions:** User is logged in and cart contains items.

**Steps:**
1. Log in with standard_user / secret_sauce.
2. Add product(s) to the cart.
3. Open cart and click "Checkout".
4. Enter invalid First Name containing special characters or incomplete data.
5. Enter invalid Last Name or Zip (if applicable).
6. Click "Continue".

**Expected Results:**
- The application prevents progression with invalid input.
- Relevant validation or error messaging appears.

**Test Data:**
- First Name: "@Invalid"
- Last Name: "User#"
- Zip: "12"

### 4. Cancel Checkout and Return to Cart
**Test Case:** Verify user can cancel checkout and return to the cart from checkout information and overview.

**Preconditions:** User is logged in and cart contains items.

**Steps:**
1. Log in and add product(s) to cart.
2. Navigate to cart and click "Checkout".
3. On checkout information page, click "Cancel".
4. Confirm the user returns to the cart page.
5. Click "Checkout" again and proceed to overview.
6. On overview page, click "Cancel".
7. Confirm the user returns to the cart page.

**Expected Results:**
- Clicking Cancel from checkout information returns user to cart.
- Clicking Cancel from overview returns user to cart.

### 5. Order Confirmation Clears Cart
**Test Case:** Verify the order confirmation resets the cart state.

**Preconditions:** User is logged in and cart contains items.

**Steps:**
1. Log in and add product(s) to cart.
2. Complete checkout end-to-end.
3. On confirmation page, click "Back Home".
4. Verify the cart icon or cart page shows an empty cart.

**Expected Results:**
- The cart is cleared after completing the order.

## Test Coverage Mapping
- AC1: Covered by test cases 1 and 4.
- AC2: Covered by test cases 1 and 2.
- AC3: Covered by test cases 1 and 4.
- AC4: Covered by test cases 1 and 5.
- AC5: Covered by test cases 2 and 3.

## Notes
- Use the stable credentials from the user story.
- Focus on visible validation messaging and UI navigation.
- Confirm the app behavior on the standard Saucedemo checkout flow.
