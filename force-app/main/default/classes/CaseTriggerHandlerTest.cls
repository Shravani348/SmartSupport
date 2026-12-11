@IsTest
private class CaseTriggerHandlerTest {

    @IsTest
    static void testAutomaticPriority() {

        List<Case> testCases = new List<Case>();

        testCases.add(new Case(
            Subject = 'Payment deducted but order not placed',
            Description = 'Payment deducted from account',
            Status = 'New',
            Origin = 'Web',
            Priority = 'Medium'
        ));

        testCases.add(new Case(
            Subject = 'General account enquiry',
            Description = 'Customer needs account information',
            Status = 'New',
            Origin = 'Web',
            Priority = 'Medium'
        ));

        Test.startTest();
        insert testCases;
        Test.stopTest();

        Set<Id> caseIds = new Map<Id, Case>(testCases).keySet();

        Map<String, Case> savedCases = new Map<String, Case>();

        for (Case c : [
            SELECT Id, Subject, Priority
            FROM Case
            WHERE Id IN :caseIds
        ]) {
            savedCases.put(c.Subject, c);
        }

        System.assertEquals(
            'High',
            savedCases.get('Payment deducted but order not placed').Priority
        );

        System.assertEquals(
            'Medium',
            savedCases.get('General account enquiry').Priority
        );
    }
}