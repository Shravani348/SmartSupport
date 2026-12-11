
import { LightningElement } from 'lwc';
import submitComplaint from '@salesforce/apex/CaseController.submitComplaint';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class ComplaintForm extends LightningElement {

    customerName = '';
    email = '';
    phone = '';
    subject = '';
    description = '';
    complaintType = 'Payment';
    origin = 'Web';

    isLoading = false;

    typeOptions = [
        { label: 'Payment', value: 'Payment' },
        { label: 'Order', value: 'Order' },
        { label: 'Delivery', value: 'Delivery' },
        { label: 'Account', value: 'Account' },
        { label: 'Technical', value: 'Technical' }
    ];

    originOptions = [
        { label: 'Web', value: 'Web' },
        { label: 'Phone', value: 'Phone' },
        { label: 'Email', value: 'Email' }
    ];

    handleChange(event) {
        const field = event.target.dataset.field;
        this[field] = event.target.value;
    }

    async handleSubmit() {

        const inputs = [
            ...this.template.querySelectorAll(
                'lightning-input, lightning-textarea, lightning-combobox'
            )
        ];

        const isValid = inputs.reduce((valid, input) => {
            input.reportValidity();
            return valid && input.checkValidity();
        }, true);

        if (!isValid) {
            return;
        }

        this.isLoading = true;

        try {
            const caseId = await submitComplaint({
                customerName: this.customerName,
                email: this.email,
                phone: this.phone,
                subject: this.subject,
                description: this.description,
                complaintType: this.complaintType,
                origin: this.origin
            });

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success!',
                    message: 'Complaint submitted successfully. Case ID: ' + caseId,
                    variant: 'success'
                })
            );

            this.resetForm();

        } catch (error) {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: error.body?.message || 'Something went wrong.',
                    variant: 'error'
                })
            );

        } finally {
            this.isLoading = false;
        }
    }

    resetForm() {
        this.customerName = '';
        this.email = '';
        this.phone = '';
        this.subject = '';
        this.description = '';
        this.complaintType = 'Payment';
        this.origin = 'Web';
    }
}
