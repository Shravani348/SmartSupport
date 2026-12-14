
public with sharing class CaseService {

    // Find an existing Contact using email
    // Otherwise, create a new Contact
    public static Contact findOrCreateContact(
        String customerName,
        String email,
        String phone
    ) {
        List<Contact> contacts = [
            SELECT Id, Name, Email
            FROM Contact
            WHERE Email = :email
            LIMIT 1
        ];

        if (!contacts.isEmpty()) {
            return contacts[0];
        }

        Contact newContact = new Contact(
            LastName = customerName,
            Email = email,
            Phone = phone
        );

        insert newContact;

        return newContact;
    }

    // Create a new complaint Case
    // Automatically assign it to Support Queue
    public static Id createCase(
        String customerName,
        String email,
        String phone,
        String subject,
        String description,
        String complaintType,
        String origin
    ) {
        Contact customer = findOrCreateContact(
            customerName,
            email,
            phone
        );

        // Find Support Queue
        Group supportQueue = [
            SELECT Id
            FROM Group
            WHERE Type = 'Queue'
            AND DeveloperName = 'Support_Queue'
            LIMIT 1
        ];

        Case newCase = new Case(
            Subject = subject,
            Description = description,
            ContactId = customer.Id,
            Status = 'New',
            Priority = 'Medium',
            Type = complaintType,
            Origin = origin,
            OwnerId = supportQueue.Id
        );

        insert newCase;

        return newCase.Id;
    }
}
