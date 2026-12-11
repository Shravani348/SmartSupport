@IsTest
private class CaseControllerTest {

    @IsTest
    static void testSubmitComplaint() {

        Test.startTest();

        Id caseId = CaseController.submitComplaint(
            'Rahul Sharma',
            'rahul@example.com',
            '9876543210',
            'Payment deducted',
            'Payment deducted but order not placed',
            'Payment',
            'Web'
        );

        Test.stopTest();

        Case createdCase = [
            SELECT Id, Subject, Status, ContactId
            FROM Case
            WHERE Id = :caseId
        ];

        System.assertEquals('Payment deducted', createdCase.Subject);
        System.assertEquals('New', createdCase.Status);
        System.assertNotEquals(null, createdCase.ContactId);
    }

    @IsTest
    static void testGetCases() {

        Test.startTest();

        List<Case> casesList = CaseController.getCases();

        Test.stopTest();

        System.assertNotEquals(null, casesList);
    }

    @IsTest
    static void testMissingRequiredFields() {

        try {
            CaseController.submitComplaint(
                '',
                'rahul@example.com',
                '9876543210',
                '',
                'Payment issue',
                'Payment',
                'Web'
            );

            System.assert(false, 'Expected validation exception.');

        } catch (AuraHandledException e) {
            System.assert(true);
        }
    }
}