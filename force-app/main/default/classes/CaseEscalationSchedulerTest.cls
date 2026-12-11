@IsTest
private class CaseEscalationSchedulerTest {

    @IsTest
    static void testCaseEscalation() {

        Case testCase = new Case(
            Subject = 'Payment issue',
            Description = 'Payment deducted from account',
            Status = 'New',
            Priority = 'High',
            Origin = 'Web'
        );

        insert testCase;

        // Make the Case appear older than 24 hours
        Test.setCreatedDate(
            testCase.Id,
            System.now().addHours(-25)
        );

        Test.startTest();

        CaseEscalationScheduler scheduler =
            new CaseEscalationScheduler();

        scheduler.execute(null);

        Test.stopTest();

        Case updatedCase = [
            SELECT Status
            FROM Case
            WHERE Id = :testCase.Id
        ];

        System.assertEquals(
            'Escalated',
            updatedCase.Status,
            'High-priority Case should be escalated after 24 hours.'
        );
    }
}