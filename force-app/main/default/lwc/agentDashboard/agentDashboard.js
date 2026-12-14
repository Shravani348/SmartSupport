
import { LightningElement } from 'lwc';

import getCases from '@salesforce/apex/CaseController.getCases';
import updateCaseStatus from '@salesforce/apex/CaseController.updateCaseStatus';
import claimCase from '@salesforce/apex/CaseController.claimCase';

import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class AgentDashboard extends LightningElement {
    cases = [];
    searchKey = '';

    selectedCaseId = '';
    selectedRows = [];

    updatedStatus = 'New';
    resolutionComments = '';

    isLoading = false;

    columns = [
        { label: 'Case Number', fieldName: 'CaseNumber', initialWidth: 115 },
        { label: 'Subject', fieldName: 'Subject', wrapText: true },
        { label: 'Status', fieldName: 'Status', initialWidth: 105 },
        { label: 'Priority', fieldName: 'Priority', initialWidth: 90 }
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
            this.cases = await getCases() || [];
        } catch (error) {
            this.showToast('Error', this.getErrorMessage(error), 'error');
        } finally {
            this.isLoading = false;
        }
    }

    get filteredCases() {
        const search = this.searchKey.trim().toLowerCase();

        return this.cases.filter(item =>
            (item.Subject || '').toLowerCase().includes(search) ||
            (item.CaseNumber || '').toLowerCase().includes(search)
        );
    }

    get hasCases() {
        return this.filteredCases.length > 0;
    }

    get caseCount() {
        return this.cases.length;
    }

    get filteredCount() {
        return this.filteredCases.length;
    }

    get showUpdateForm() {
        return Boolean(this.selectedCaseId);
    }

    get selectedCase() {
        return this.cases.find(item => item.Id === this.selectedCaseId);
    }

    get selectedCaseSubject() {
        return this.selectedCase?.Subject || 'Untitled Complaint';
    }

    get selectedCaseNumber() {
        return this.selectedCase?.CaseNumber || '';
    }

    get selectedCasePriority() {
        return this.selectedCase?.Priority || 'Normal';
    }

    handleSearch(event) {
        this.searchKey = event.target.value;
        this.clearSelection();
    }

    handleRowSelection(event) {
        const selected = event.detail.selectedRows;

        if (!selected.length) {
            this.clearSelection();
            return;
        }

        const item = selected[0];

        this.selectedCaseId = item.Id;
        this.selectedRows = [item.Id];
        this.updatedStatus = item.Status;
        this.resolutionComments = item.Resolution_Comments__c || '';
    }

    handleUpdatedStatus(event) {
        this.updatedStatus = event.detail.value;
    }

    handleResolutionComments(event) {
        this.resolutionComments = event.target.value;
    }

    async handleClaimCase() {
        if (!this.selectedCaseId) {
            this.showToast('Required', 'Select a complaint first.', 'warning');
            return;
        }

        this.isLoading = true;

        try {
            await claimCase({ caseId: this.selectedCaseId });

            this.showToast('Success', 'Complaint claimed successfully!', 'success');

            this.clearSelection();
            await this.loadCases();
        } catch (error) {
            this.showToast('Unable to Claim', this.getErrorMessage(error), 'error');
        } finally {
            this.isLoading = false;
        }
    }

    async handleSave() {
        if (!this.selectedCaseId) {
            this.showToast('Required', 'Select a complaint first.', 'warning');
            return;
        }

        if (this.updatedStatus === 'Closed' && !this.resolutionComments.trim()) {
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

            this.showToast('Success', 'Complaint updated successfully!', 'success');

            this.clearSelection();
            await this.loadCases();
        } catch (error) {
            this.showToast('Update Failed', this.getErrorMessage(error), 'error');
        } finally {
            this.isLoading = false;
        }
    }

    handleCancel() {
        this.clearSelection();
    }

    clearSelection() {
        this.selectedCaseId = '';
        this.selectedRows = [];
        this.updatedStatus = 'New';
        this.resolutionComments = '';
    }

    getErrorMessage(error) {
        return error?.body?.message ||
            error?.message ||
            'Something went wrong. Please try again.';
    }

    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({ title, message, variant })
        );
    }
}
