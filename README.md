# SmartSupport
### Salesforce-Based Customer Complaint Management System

SmartSupport is a Salesforce application designed to simplify customer complaint management through automation, dashboards, and centralized Case tracking.

## Features

- **Complaint Submission:** Customers can submit complaints through an LWC form.
- **Contact Management:** Automatically finds or creates customer Contacts.
- **Queue Assignment:** New Cases are assigned to the Support Queue.
- **Priority Management:** Automatically assigns priority based on complaint keywords.
- **Agent Dashboard:** Agents can search, claim, and update complaints.
- **Admin Dashboard:** Displays complaint statistics and recent Cases.
- **Automatic Escalation:** Escalates unresolved High-priority Cases after 24 hours.
- **Follow-up Tasks:** Automatically creates Tasks for escalated complaints.
- **Validation:** Requires resolution comments before closing a Case.

## Tech Stack

- Salesforce Platform
- Apex & SOQL
- Lightning Web Components (LWC)
- Salesforce Flow
- Validation Rules
- Salesforce CLI
- Git & GitHub

## Project Structure

```text
SmartSupport/
├── force-app/
│   └── main/default/
│       ├── classes/
│       ├── triggers/
│       ├── lwc/
│       │   ├── complaintForm/
│       │   ├── agentDashboard/
│       │   └── adminDashboard/
│       ├── flows/
│       ├── objects/
│       ├── permissionsets/
│       └── queues/
├── scripts/
├── scheduleCaseEscalation.apex
└── sfdx-project.json
```

## Setup

**1. Clone the repository**

```bash
git clone https://github.com/Shravani348/SmartSupport.git
cd SmartSupport
```

**2. Connect Salesforce**

```bash
sf org login web --alias SmartSupportDev
```

**3. Deploy the project**

```bash
sf project deploy start --target-org SmartSupportDev
```

**4. Run Apex tests**

```bash
sf apex run test --target-org SmartSupportDev --wait 30 --result-format human
```

**5. Configure scheduled escalation**

```bash
sf apex run --file scheduleCaseEscalation.apex --target-org SmartSupportDev
```

## Testing

Latest recorded targeted Apex test results:

- Test Classes: 4
- Tests Passed: 6
- Tests Failed: 0

Core complaint submission, dashboard interactions, Case claiming, and status updates were manually tested in the development org.

## Future Scope

- AI-based complaint classification.
- Sentiment analysis.
- Intelligent agent assignment.
- AI-powered resolution suggestions.
- Advanced complaint analytics.


---

*SmartSupport demonstrates Salesforce CRM development, Apex programming, Lightning Web Components, and workflow automation.*