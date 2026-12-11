public with sharing class CaseTriggerHandler {

    public static void handleBeforeInsert(List<Case> casesList) {

        for (Case complaint : casesList) {

            String complaintText =
                (complaint.Subject == null ? '' : complaint.Subject) +
                ' ' +
                (complaint.Description == null ? '' : complaint.Description);

            complaintText = complaintText.toLowerCase();

            if (
                complaintText.contains('payment deducted') ||
                complaintText.contains('fraud') ||
                complaintText.contains('unauthorized transaction') ||
                complaintText.contains('money deducted')
            ) {
                complaint.Priority = 'High';
            }
        }
    }
}