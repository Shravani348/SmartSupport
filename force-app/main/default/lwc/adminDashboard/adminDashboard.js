
import { LightningElement } from 'lwc';
import getCases from '@salesforce/apex/CaseController.getCases';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class AdminDashboard extends LightningElement {

    cases = [];
    isLoading = false;

    totalCases = 0;
    newCases = 0;
    workingCases = 0;
    escalatedCases = 0;
    closedCases = 0;

    // Complaint table columns
    columns = [
        { label: 'Case Number', fieldName: 'CaseNumber' },
        { label: 'Subject', fieldName: 'Subject' },
        { label: 'Type', fieldName: 'Type' },
        { label: 'Priority', fieldName: 'Priority' },
        { label: 'Status', fieldName: 'Status' }
    ];

    connectedCallback() {
        this.loadDashboard();
    }

    // Calculate percentage for progress bars
    getPercentage(count) {
        if (this.totalCases === 0) {
            return 0;
        }

        return Math.round((count / this.totalCases) * 100);
    }

    // Dynamic progress bar widths
    get newBarStyle() {
        return `width: ${this.getPercentage(this.newCases)}%;`;
    }

    get workingBarStyle() {
        return `width: ${this.getPercentage(this.workingCases)}%;`;
    }

    get escalatedBarStyle() {
        return `width: ${this.getPercentage(this.escalatedCases)}%;`;
    }

    get closedBarStyle() {
        return `width: ${this.getPercentage(this.closedCases)}%;`;
    }

    // Load complaint records
    async loadDashboard() {

        this.isLoading = true;

        try {

            this.cases = await getCases();

            // Calculate total complaints
            this.totalCases = this.cases.length;

            // Calculate complaints by status
            this.newCases = this.cases.filter(
                item => item.Status === 'New'
            ).length;

            this.workingCases = this.cases.filter(
                item => item.Status === 'Working'
            ).length;

            this.escalatedCases = this.cases.filter(
                item => item.Status === 'Escalated'
            ).length;

            this.closedCases = this.cases.filter(
                item => item.Status === 'Closed'
            ).length;

        } catch (error) {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Error',
                    message: error.body?.message ||
                        'Unable to load dashboard data.',
                    variant: 'error'
                })
            );

        } finally {
            this.isLoading = false;
        }
    }
}
