# SmartSupport
### Salesforce-Based Customer Complaint Management System

SmartSupport is a Salesforce application developed to manage customer complaints using custom Lightning Web Components, Apex classes, triggers, Salesforce Flow, and scheduled Apex.

The application provides a complaint submission interface, a support-agent dashboard, and an administrator dashboard. It also includes rule-based complaint prioritization and scheduled escalation of eligible complaints.

## 1. Problem Statement

Customer complaints require a systematic process for recording, tracking, prioritizing, and resolving issues.

SmartSupport demonstrates how Salesforce can be used to centralize complaint records and automate selected parts of the complaint management process.

## 2. Implemented Features

### Complaint Submission
- A custom Lightning Web Component provides the complaint submission form.
- Customers can enter their name, email, phone number, complaint subject, description, complaint type, and origin.
- Apex checks for an existing Contact using the submitted email address.
- If no matching Contact is found, a new Contact is created.
- A Case is created and linked to the Contact.

### Rule-Based Complaint Prioritization
- An Apex trigger executes before a Case is inserted.
- The trigger handler checks the Case Subject and Description.
- It assigns High priority when the complaint contains configured keywords:
  - `payment deducted`
  - `fraud`
  - `unauthorized transaction`
  - `money deducted`
- Other complaints retain the Medium priority initially assigned by the Case creation service.

### Agent Dashboard
- Displays recent complaint records.
- Supports searching by Case Number and Subject.
- Allows an agent to select a complaint.
- Allows the selected Case status to be updated.
- Allows resolution comments to be entered and saved.
- Prevents the dashboard from submitting a Closed status without resolution comments.

### Administrator Dashboard
- Displays the total number of Cases retrieved.
- Shows counts for New, Working, Escalated, and Closed statuses.
- Displays recent complaint records.
- Provides status distribution using progress bars.
- Includes a refresh option.

**Data limitation:** The dashboard uses an Apex method that retrieves a maximum of 100 recent Cases. Therefore, the displayed statistics represent those retrieved records, not necessarily every Case in the Salesforce organization.

### Scheduled Complaint Escalation
- A Schedulable Apex class checks for High-priority Cases.
- It selects Cases that are not closed, are not already Escalated, and were created more than 24 hours earlier.
- Eligible Cases are updated to Escalated.
- The scheduling script configures the job to run hourly.

### Automatic Follow-up Task
- A Salesforce record-triggered Flow responds when a Case becomes Escalated.
- The Flow creates a follow-up Task related to that Case.
- The configured Task has High priority.

### Resolution Validation
- A Case validation rule requires `Resolution_Comments__c` before a Case can be closed.
- This validation is enforced at the Salesforce record level.

## 3. Technology Stack

| Technology | Usage |
|---|---|
| Salesforce Platform | Application and CRM platform |
| Apex | Server-side business logic |
| SOQL | Querying Salesforce records |
| Lightning Web Components | Complaint form and dashboards |
| Salesforce Flow | Follow-up Task automation |
| Scheduled Apex | Periodic complaint escalation |
| Salesforce CLI | Metadata retrieval and deployment |
| Visual Studio Code | Development environment |
| Git and GitHub | Source control |

## 4. Application Components

### Apex Classes

| Class | Responsibility |
|---|---|
| `CaseController` | Exposes complaint submission, Case retrieval, and Case status update methods to Lightning components. |
| `CaseService` | Finds or creates a Contact and creates a Case. |
| `CaseTriggerHandler` | Implements keyword-based priority assignment. |
| `CaseEscalationScheduler` | Identifies and escalates eligible High-priority Cases. |

### Apex Trigger

- `CaseTrigger` – Executes the priority-assignment handler before Case insertion.

### Lightning Web Components

| Component | Responsibility |
|---|---|
| `complaintForm` | Accepts customer complaint information. |
| `agentDashboard` | Displays, searches, and updates complaint records. |
| `adminDashboard` | Displays complaint statistics and recent records. |

### Salesforce Automation

| Component | Purpose |
|---|---|
| `Case_Escalation_Follow_Up` | Creates a follow-up Task when a Case becomes Escalated. |
| `Require_Resolution_Comments` | Requires resolution comments before closing a Case. |
| `CaseEscalationScheduler` | Runs the scheduled escalation check. |

## 5. Salesforce Data Model

### Standard Objects
- **Case:** Stores complaint details, status, priority, type, origin, and resolution comments.
- **Contact:** Stores customer information.
- **Task:** Stores follow-up activities created by the escalation Flow.

### Custom Object
- **Resolution_Note__c:** A custom object configured to store resolution-related notes.
- **Case__c:** Lookup field to Case.
- **Note__c:** Long Text Area field.
- **Action_Taken__c:** Text Area field.

### Custom Case Field
- **Resolution_Comments__c:** Stores resolution comments on a Case.

Note: The Resolution Note custom object is present in the Salesforce metadata, but the current complaint interface uses the Case-level Resolution Comments field.

## 6. Access Configuration

The project includes the following Salesforce access components:

- `SmartSupport_Admin` – Permission set configured with administrative Case, Contact, and Resolution Note object permissions.
- `SmartSupport_Agent` – Permission set configured with agent-level Case, Contact, and Resolution Note object permissions.
- `Support_Queue` – A Salesforce queue created for support-related Case management.

The Admin permission set has been assigned to the development user's account. The Agent permission set is available but requires a separate user account for multi-user testing.

## 7. Application Workflow

```text
Customer
   |
   v
Complaint Form (LWC)
   |
   v
CaseController
   |
   v
CaseService
   |
   +----> Find existing Contact by email
   |          |
   |          +----> Create Contact if not found
   |
   v
Create Case
   |
   v
CaseTrigger
   |
   v
Keyword-Based Priority Assignment
   |
   +------------------------+
   |                        |
   v                        v
Agent Dashboard       Admin Dashboard
   |
   v
Update Case Status
   |
   v
Add Resolution Comments
   |
   v
Scheduled Apex
   |
   v
Check eligible High-priority Cases
   |
   v
Update Case to Escalated
   |
   v
Salesforce Flow
   |
   v
Create Follow-up Task
```

## 8. Project Structure

```text
SmartSupport/
│
├── config/
│
├── force-app/
│   └── main/
│       └── default/
│           ├── classes/
│           ├── flexipages/
│           ├── flows/
│           ├── lwc/
│           │   ├── complaintForm/
│           │   ├── agentDashboard/
│           │   └── adminDashboard/
│           ├── objects/
│           ├── permissionsets/
│           ├── queues/
│           └── triggers/
│
├── scripts/
├── scheduleCaseEscalation.apex
├── sfdx-project.json
├── package.json
└── README.md
```

## 9. Prerequisites

- Salesforce Developer Edition account
- Salesforce CLI
- Visual Studio Code
- Salesforce Extension Pack
- Git

## 10. Setup Instructions

### Step 1: Clone the repository

```bash
git clone https://github.com/Shravani348/SmartSupport.git
cd SmartSupport
```

### Step 2: Authorize a Salesforce organization

```bash
sf org login web --alias SmartSupportDev
```

Complete the login in the browser.

### Step 3: Deploy project metadata

```bash
sf project deploy start --target-org SmartSupportDev
```

### Step 4: Run Apex tests

```bash
sf apex run test --target-org SmartSupportDev --wait 10
```

### Step 5: Open the Salesforce organization

```bash
sf org open --target-org SmartSupportDev
```

### Step 6: Configure the scheduled escalation job

```bash
sf apex run --file scheduleCaseEscalation.apex --target-org SmartSupportDev
```

The script checks for an existing active job before scheduling the hourly escalation process.

### Step 7: Configure user access

Assign the appropriate permission sets through Salesforce Setup.

For testing the separate Agent and Admin access configurations, create or use separate Salesforce user accounts and assign the relevant permission sets.

## 11. Testing

The project contains Apex test classes for:

- `CaseControllerTest`
- `CaseTriggerHandlerTest`
- `CaseEscalationSchedulerTest`
- `CaseEscalationEndToEndTest`

The end-to-end test checks the escalation process and the creation of a related follow-up Task.

The Apex test classes were executed successfully in the development organization during project verification.

## 12. Known Limitations

- Dashboard statistics and complaint lists are limited to the latest 100 Cases retrieved by the Apex controller.
- Separate Agent-user testing requires an additional Salesforce user.
- The Support Queue has been created, but automatic assignment of new complaints to that queue is not implemented.
- The Resolution Note custom object is configured but is not currently integrated into the complaint interface.
- Additional CRUD/FLS enforcement, security review, and broader testing are needed before production use.

## 13. Future Scope

### CasePilot AI – Planned Enhancement

CasePilot AI is a proposed future extension of SmartSupport. It is not part of the current implementation.

Potential enhancements include:

- AI-based complaint classification.
- Customer sentiment analysis.
- Knowledge-base search using Retrieval-Augmented Generation (RAG).
- AI-generated resolution recommendations.
- Similar complaint identification.
- Intelligent agent assignment.
- AI-assisted response suggestions.
- Advanced complaint analytics.

## Author

**Shravani Paralkar**

Third-Year Information Technology Engineering Student

GitHub: [Shravani348](https://github.com/Shravani348)

---

*SmartSupport is a Salesforce development project demonstrating Apex programming, Lightning Web Components, CRM data management, and Salesforce automation.*