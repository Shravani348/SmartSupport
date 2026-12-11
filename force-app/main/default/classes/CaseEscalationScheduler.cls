public with sharing class CaseEscalationScheduler
    implements Schedulable {

    public void execute(SchedulableContext context) {

        // Find High-priority Cases open for more than 24 hours
        List<Case> casesToEscalate = [
            SELECT Id, Status, Priority, CreatedDate
            FROM Case
            WHERE Priority = 'High'
            AND IsClosed = false
            AND Status != 'Escalated'
            AND CreatedDate <= :System.now().addHours(-24)
        ];

        // Escalate the matching Cases
        for (Case complaint : casesToEscalate) {
            complaint.Status = 'Escalated';
        }

        // Save changes
        if (!casesToEscalate.isEmpty()) {
            update casesToEscalate;
        }
    }
}