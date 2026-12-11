
import { LightningElement } from 'lwc';

import getCases from '@salesforce/apex/CaseController.getCases';
import updateCaseStatus from '@salesforce/apex/CaseController.updateCaseStatus';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class AgentDashboard extends LightningElement {

    cases = [];
    searchKey = '';

    selectedCaseId = '';
    updatedStatus = 'New';
    resolutionComments = '';

    isLoading = false;

    columns = [
        { label: 'Case Number', fieldName: 'CaseNumber' },
        { label: 'Subject', fieldName: 'Subject' },
        { label: 'Status', fieldName: 'Status' },
        { label: 'Priority', fieldName: 'Priority' },
        { label: 'Type', fieldName: 'Type' }
    ];

    updateStatusOptions = [
        { label: 'New', value: 'New' },
        { label: 'Working', value: 'Working' },
        { label: 'Escalated', value: 'Escalated' },
        { label: 'Closed', value: 'Closed' }
    ];

    connectedCallback() {
        this.loadCases();
    }

    async loadCases() {
        this.isLoading = true;

        try {
            this.cases = await getCases();
        } catch (error) {
            this.showToast(
                'Error',
                error.body?.message || 'Unable to load complaints.',
                'error'
            );
        } finally {
            this.isLoading = false;
        }
    }

    get filteredCases() {
        return this.cases.filter(item =>
            (item.Subject || '').toLowerCase().includes(this.searchKey) ||
            (item.CaseNumber || '').toLowerCase().includes(this.searchKey)
        );
    }

    get hasCases() {
        return this.filteredCases.length > 0;
    }

    get caseOptions() {
        return this.filteredCases.map(item => ({
            label: item.CaseNumber + ' - ' + item.Subject,
            value: item.Id
        }));
    }

    get showUpdateForm() {
        return Boolean(this.selectedCaseId);
    }

    handleSearch(event) {
        this.searchKey = event.target.value.toLowerCase();
        this.selectedCaseId = '';
    }

    handleCaseSelect(event) {
        this.selectedCaseId = event.detail.value;

        const selectedCase = this.cases.find(
            item => item.Id === this.selectedCaseId
        );

        if (selectedCase) {
            this.updatedStatus = selectedCase.Status;
            this.resolutionComments =
                selectedCase.Resolution_Comments__c || '';
        }
    }

    handleUpdatedStatus(event) {
        this.updatedStatus = event.detail.value;
    }

    handleResolutionComments(event) {
        this.resolutionComments = event.target.value;
    }

    async handleSave() {

        if (
            this.updatedStatus === 'Closed' &&
            !this.resolutionComments.trim()
        ) {
            this.showToast(
                'Required',
                'Enter resolution comments before closing.',
                'warning'
            );
            return;
        }

        this.isLoading = true;

        try {
            await updateCaseStatus({
                caseId: this.selectedCaseId,
                newStatus: this.updatedStatus,
                resolutionComments: this.resolutionComments
            });

            this.showToast(
                'Success',
                'Complaint updated successfully!',
                'success'
            );

            this.selectedCaseId = '';
            this.resolutionComments = '';

            await this.loadCases();

        } catch (error) {
            this.showToast(
                'Error',
                error.body?.message || 'Unable to update complaint.',
                'error'
            );
        } finally {
            this.isLoading = false;
        }
    }

    handleCancel() {
        this.selectedCaseId = '';
        this.resolutionComments = '';
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({
                title,
                message,
                variant
            })
        );
    }
}
