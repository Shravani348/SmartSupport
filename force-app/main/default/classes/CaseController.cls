
public with sharing class CaseController {

    // Submit a new customer complaint
    @AuraEnabled
    public static Id submitComplaint(
        String customerName,
        String email,
        String phone,
        String subject,
        String description,
        String complaintType,
        String origin
    ) {

        if (String.isBlank(customerName) ||
            String.isBlank(email) ||
            String.isBlank(subject) ||
            String.isBlank(description)) {

            throw new AuraHandledException(
                'Please fill all required fields.'
            );
        }

        return CaseService.createCase(
            customerName,
            email,
            phone,
            subject,
            description,
            complaintType,
            origin
        );
    }

    // Get recent complaints
    @AuraEnabled(cacheable=true)
    public static List<Case> getCases() {

        return [
            SELECT Id,
                   CaseNumber,
                   Subject,
                   Status,
                   Priority,
                   Type,
                   CreatedDate,
                   Resolution_Comments__c
            FROM Case
            WITH USER_MODE
            ORDER BY CreatedDate DESC
            LIMIT 100
        ];
    }

    // Update complaint status and resolution comments
    @AuraEnabled
    public static void updateCaseStatus(
        Id caseId,
        String newStatus,
        String resolutionComments
    ) {

        try {

            if (caseId == null || String.isBlank(newStatus)) {
                throw new AuraHandledException(
                    'Case ID and status are required.'
                );
            }

            Case complaint = [
                SELECT Id,
                       Status,
                       Resolution_Comments__c
                FROM Case
                WHERE Id = :caseId
                WITH USER_MODE
                LIMIT 1
            ];

            complaint.Status = newStatus;
            complaint.Resolution_Comments__c = resolutionComments;

            update as user complaint;

        } catch (Exception e) {

            throw new AuraHandledException(
                'Unable to update complaint: ' + e.getMessage()
            );
        }
    }

    // Allow an agent to claim a complaint from Support Queue
   
// Allow an agent to claim a complaint from Support Queue
@AuraEnabled
public static void claimCase(Id caseId) {

    try {
        if (caseId == null) {
            throw new AuraHandledException(
                'Please select a complaint.'
            );
        }

        // Lock the Case record to prevent simultaneous claims
        Case complaint = [
            SELECT Id, OwnerId, CaseNumber
            FROM Case
            WHERE Id = :caseId
            FOR UPDATE
        ];

        // Find the Support Queue
        List<Group> supportQueues = [
            SELECT Id, DeveloperName
            FROM Group
            WHERE Type = 'Queue'
            AND DeveloperName = 'Support_Queue'
            LIMIT 1
        ];

        // Check whether the queue exists
        if (supportQueues.isEmpty()) {
            throw new AuraHandledException(
                'Support Queue not found. Please check its Developer Name.'
            );
        }

        Id supportQueueId = supportQueues[0].Id;

        // Check whether the complaint is still available
        if (complaint.OwnerId != supportQueueId) {
            throw new AuraHandledException(
                'This complaint has already been claimed or assigned.'
            );
        }

        // Assign complaint to the logged-in agent
        complaint.OwnerId = UserInfo.getUserId();

        update complaint;

    } catch (AuraHandledException e) {
        // Preserve the original error message
        throw e;

    } catch (Exception e) {
        throw new AuraHandledException(
            'Unable to claim complaint: ' + e.getMessage()
        );
    }
}


}
