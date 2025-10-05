// Main simulator controller
class CPUSchedulingSimulator {
    constructor() {
        this.processes = [];
        this.currentAlgorithm = 'fcfs';
        this.isRunning = false;
        this.timeQuantum = 2;
        this.simulationSpeed = 1000; // ms per time unit
        
        this.initializeEventListeners();
        this.updateAlgorithmExplanation();
    }
    
    initializeEventListeners() {
        // Algorithm selection
        document.getElementById('algorithm-select').addEventListener('change', (e) => {
            this.currentAlgorithm = e.target.value;
            this.updateAlgorithmExplanation();
        });
        
        // Time quantum input
        document.getElementById('time-quantum').addEventListener('change', (e) => {
            this.timeQuantum = parseInt(e.target.value);
        });
        
        // Process form
        document.getElementById('add-process').addEventListener('click', () => {
            this.addProcessFromForm();
        });
        
        // Simulation controls
        document.getElementById('start-simulation').addEventListener('click', () => {
            this.startSimulation();
        });
        
        document.getElementById('reset-simulation').addEventListener('click', () => {
            this.resetSimulation();
        });
        
        document.getElementById('clear-processes').addEventListener('click', () => {
            this.clearProcesses();
        });
        
        // Enter key for process form
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && document.getElementById('process-id').value) {
                this.addProcessFromForm();
            }
        });
    }
    
    addProcessFromForm() {
        const id = document.getElementById('process-id').value.trim();
        const arrivalTime = parseInt(document.getElementById('arrival-time').value);
        const burstTime = parseInt(document.getElementById('burst-time').value);
        const priority = parseInt(document.getElementById('priority').value);
        
        if (!id) {
            this.showNotification('Please enter a Process ID', 'error');
            return;
        }
        
        if (this.processes.find(p => p.id === id)) {
            this.showNotification('Process ID already exists', 'error');
            return;
        }
        
        if (burstTime < 1) {
            this.showNotification('Burst time must be at least 1', 'error');
            return;
        }
        
        if (priority < 1) {
            this.showNotification('Priority must be at least 1', 'error');
            return;
        }
        
        this.addProcess(id, arrivalTime, burstTime, priority);
        
        // Clear form and focus on ID for next input
        document.getElementById('process-id').value = '';
        document.getElementById('process-id').focus();
        
        this.showNotification(`Process ${id} added successfully`, 'success');
    }
    
    addProcess(id, arrivalTime, burstTime, priority = 1) {
        const process = new Process(id, arrivalTime, burstTime, priority);
        this.processes.push(process);
        this.updateVisualizations();
    }
    
    startSimulation() {
        if (this.processes.length === 0) {
            this.showNotification('Please add at least one process before starting simulation', 'error');
            return;
        }
        
        if (this.isRunning) {
            this.showNotification('Simulation is already running', 'warning');
            return;
        }
        
        this.isRunning = true;
        document.getElementById('start-simulation').disabled = true;
        
        let result;
        switch (this.currentAlgorithm) {
            case 'fcfs':
                result = SchedulingAlgorithms.fcfs([...this.processes]);
                break;
            case 'sjf':
                result = SchedulingAlgorithms.sjf([...this.processes]);
                break;
            case 'srtf':
                result = SchedulingAlgorithms.srtf([...this.processes]);
                break;
            case 'rr':
                result = SchedulingAlgorithms.roundRobin([...this.processes], this.timeQuantum);
                break;
            case 'priority':
                result = SchedulingAlgorithms.priority([...this.processes]);
                break;
            default:
                result = SchedulingAlgorithms.fcfs([...this.processes]);
        }
        
        this.animateSimulation(result.ganttChart, result.processes);
    }
    
    async animateSimulation(ganttChart, finalProcesses) {
        const currentProcessDiv = document.getElementById('current-process');
        const queueDisplay = document.getElementById('queue-display');
        const ganttDisplay = document.getElementById('gantt-display');
        
        // Reset displays
        ganttDisplay.innerHTML = '';
        currentProcessDiv.innerHTML = '<span class="idle-text">Simulation Starting...</span>';
        
        let currentTime = 0;
        
        for (const segment of ganttChart) {
            // Update current process
            currentProcessDiv.innerHTML = segment.process;
            currentProcessDiv.classList.add('executing');
            
            // Update Gantt chart
            const ganttSegment = document.createElement('div');
            ganttSegment.className = 'gantt-item';
            ganttSegment.textContent = segment.process;
            ganttSegment.setAttribute('data-start', segment.start);
            ganttSegment.setAttribute('data-end', segment.end);
            ganttDisplay.appendChild(ganttSegment);
            
            // Scroll Gantt chart to show latest segment
            ganttDisplay.scrollLeft = ganttDisplay.scrollWidth;
            
            // Calculate and update waiting processes
            const waitingProcesses = this.processes.filter(p => 
                p.arrivalTime <= segment.end && p.id !== segment.process
            );
            Visualization.updateReadyQueue(waitingProcesses);
            
            // Wait for the duration of this segment
            const duration = (segment.end - segment.start) * this.simulationSpeed;
            await this.sleep(duration);
            
            currentProcessDiv.classList.remove('executing');
            currentTime = segment.end;
        }
        
        // Simulation complete
        currentProcessDiv.innerHTML = '<span class="idle-text">Simulation Complete</span>';
        this.processes = finalProcesses;
        this.updateVisualizations(ganttChart);
        
        // Calculate and display final stats
        const totalTime = ganttChart.length > 0 ? 
            ganttChart[ganttChart.length - 1].end : 0;
        Visualization.updateStats(this.processes, totalTime);
        
        this.isRunning = false;
        document.getElementById('start-simulation').disabled = false;
        
        this.showNotification('Simulation completed successfully', 'success');
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    updateVisualizations(ganttChart = []) {
        Visualization.updateProcessTable(this.processes);
        Visualization.updateReadyQueue(this.processes);
        
        if (ganttChart.length > 0) {
            Visualization.updateGanttChart(ganttChart);
        }
        
        // Update total processes count
        document.getElementById('total-processes').textContent = this.processes.length;
    }
    
    updateAlgorithmExplanation() {
        Visualization.updateAlgorithmExplanation(this.currentAlgorithm);
    }
    
    resetSimulation() {
        this.processes = this.processes.map(p => {
            const newProcess = new Process(p.id, p.arrivalTime, p.burstTime, p.priority);
            return newProcess;
        });
        
        this.isRunning = false;
        document.getElementById('start-simulation').disabled = false;
        
        // Clear displays
        document.getElementById('current-process').innerHTML = '<span class="idle-text">Waiting for Processes...</span>';
        document.getElementById('queue-display').innerHTML = '<div class="empty-queue"><span>No processes in queue</span></div>';
        document.getElementById('gantt-display').innerHTML = '<div class="empty-gantt"><span>Simulation not started</span></div>';
        
        // Reset stats
        document.getElementById('avg-waiting').textContent = '0';
        document.getElementById('avg-turnaround').textContent = '0';
        document.getElementById('throughput').textContent = '0';
        document.getElementById('total-processes').textContent = this.processes.length;
        
        this.updateVisualizations();
        this.showNotification('Simulation reset', 'info');
    }
    
    clearProcesses() {
        this.processes = [];
        this.resetSimulation();
        this.showNotification('All processes cleared', 'info');
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 10000;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
        
        // Close on click
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }
    
    getNotificationColor(type) {
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#6366f1'
        };
        return colors[type] || colors.info;
    }
}

// Initialize simulator when page loads
document.addEventListener('DOMContentLoaded', () => {
    new CPUSchedulingSimulator();
});