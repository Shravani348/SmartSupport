
String jobName = 'SmartSupport Case Escalation';

List<CronTrigger> existingJobs = [
    SELECT Id, State
    FROM CronTrigger
    WHERE CronJobDetail.Name = :jobName
    AND State IN (
        'WAITING',
        'ACQUIRED',
        'EXECUTING',
        'PAUSED',
        'BLOCKED'
    )
];

if (existingJobs.isEmpty()) {

    String cronExpression = '0 0 * * * ?';

    String jobId = System.schedule(
        jobName,
        cronExpression,
        new CaseEscalationScheduler()
    );

    System.debug('SUCCESS: Scheduler activated. Job ID: ' + jobId);

} else {

    System.debug('INFO: Scheduler is already active. No duplicate created.');
}
