
@IsTest
private class CaseEscalationEndToEndTest {

    @IsTest
    static void testAutomaticEscalationAndFollowUpTask() {

        // Create a High-priority complaint
        Case testCase = new Case(
            Subject = 'E2E Test - Payment Complaint',
            Description = 'Payment deducted but order not placed.',
            Status = 'New',
            Priority = 'High',
            Origin = 'Web'
        );

        insert testCase;

        // Make the complaint older than 24 hours
        Test.setCreatedDate(
            testCase.Id,
            System.now().addHours(-25)
        );

        // Execute the escalation scheduler
        Test.startTest();

        CaseEscalationScheduler scheduler =
            new CaseEscalationScheduler();

        scheduler.execute(null);

        Test.stopTest();

        // Verify that the complaint was escalated
        Case updatedCase = [
            SELECT Id, Status, Priority
            FROM Case
            WHERE Id = :testCase.Id
        ];

        System.assertEquals(
            'Escalated',
            updatedCase.Status,
            'High-priority complaint should be escalated.'
        );

        // Verify that the Flow created a follow-up Task
        List<Task> followUpTasks = [
            SELECT Id, Subject, Status, Priority, WhatId
            FROM Task
            WHERE WhatId = :testCase.Id
            AND Subject = 'Follow up on escalated complaint'
        ];

        System.assertEquals(
            1,
            followUpTasks.size(),
            'A follow-up Task should be created by the Flow.'
        );

        System.debug(
            'SUCCESS: Complaint escalated and follow-up Task created.'
        );
    }
}
