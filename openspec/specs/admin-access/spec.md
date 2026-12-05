# admin-access Specification

## Purpose
Defines who can enter the admin console, how they sign in and out, and what the console's navigation offers each role.

## Requirements

### Requirement: Admin sign-in
The console's start page SHALL ask for email and password. A successful sign-in by an admin or superadmin SHALL show "Login Successful" and open the console.

#### Scenario: Admin signs in
- **WHEN** an admin submits correct credentials
- **THEN** they see "Login Successful" and the console opens

### Requirement: Plain users are turned away
A correct sign-in by an account whose role is `user` SHALL be signed out again with "This account does not have access to the admin console."

#### Scenario: User account tries the console
- **WHEN** a plain user signs in to the console
- **THEN** they stay on the sign-in page with the no-access message

### Requirement: Console pages need a session
Opening any console page without an admin session SHALL return to the sign-in page; opening the sign-in page with an admin session SHALL go to the console.

#### Scenario: Signed out visitor
- **WHEN** a signed-out person opens `/admin/battles`
- **THEN** they are sent to the sign-in page

### Requirement: Sign out
The user menu SHALL offer Logout, which asks "Are you sure you want to logout?" and on Yes signs out and returns to the sign-in page.

#### Scenario: Confirming logout
- **WHEN** an admin chooses Logout and confirms
- **THEN** they are signed out and back on the sign-in page

### Requirement: Navigation
The sidebar SHALL link to Emcees, Leagues, Locations, Events, Battles, Verses, Users, Reppin, Techniques, Feedback, Contact, Founders and Site Settings, plus Dev Stats for superadmins only. It SHALL collapse to icons with tooltips and include a light/dark switch.

#### Scenario: Admin's sidebar
- **WHEN** an admin (not superadmin) views the sidebar
- **THEN** Dev Stats is not listed
