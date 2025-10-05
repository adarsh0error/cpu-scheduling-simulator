// js/scheduling-algorithms.js

// Process class to represent a process
class Process {
    constructor(id, arrivalTime, burstTime, priority = 1) {
        this.id = id;
        this.arrivalTime = parseInt(arrivalTime);
        this.burstTime = parseInt(burstTime);
        this.remainingTime = parseInt(burstTime);
        this.priority = parseInt(priority);
        this.waitingTime = 0;
        this.turnaroundTime = 0;
        this.completionTime = 0;
        this.startTime = null;
        this.status = 'waiting'; // waiting, running, completed
    }
}

// Scheduling Algorithms Implementation
class SchedulingAlgorithms {
    static fcfs(processes) {
        // Sort by arrival time
        const sortedProcesses = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
        let currentTime = 0;
        const ganttChart = [];
        
        for (const process of sortedProcesses) {
            if (currentTime < process.arrivalTime) {
                currentTime = process.arrivalTime;
            }
            
            process.startTime = currentTime;
            process.completionTime = currentTime + process.burstTime;
            process.turnaroundTime = process.completionTime - process.arrivalTime;
            process.waitingTime = process.startTime - process.arrivalTime;
            process.status = 'completed';
            
            ganttChart.push({
                process: process.id,
                start: currentTime,
                end: process.completionTime
            });
            
            currentTime = process.completionTime;
        }
        
        return { processes: sortedProcesses, ganttChart };
    }
    
    static sjf(processes) {
        // Sort by arrival time first
        const sortedByArrival = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
        let currentTime = 0;
        const completed = [];
        const ganttChart = [];
        const readyQueue = [];
        
        while (completed.length < sortedByArrival.length) {
            // Add arrived processes to ready queue
            for (const process of sortedByArrival) {
                if (process.arrivalTime <= currentTime && 
                    !completed.includes(process) && 
                    !readyQueue.includes(process)) {
                    readyQueue.push(process);
                }
            }
            
            if (readyQueue.length === 0) {
                currentTime++;
                continue;
            }
            
            // Sort ready queue by burst time (SJF)
            readyQueue.sort((a, b) => a.burstTime - b.burstTime);
            const currentProcess = readyQueue.shift();
            
            currentProcess.startTime = currentTime;
            currentProcess.completionTime = currentTime + currentProcess.burstTime;
            currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime;
            currentProcess.waitingTime = currentProcess.startTime - currentProcess.arrivalTime;
            currentProcess.status = 'completed';
            
            ganttChart.push({
                process: currentProcess.id,
                start: currentTime,
                end: currentProcess.completionTime
            });
            
            currentTime = currentProcess.completionTime;
            completed.push(currentProcess);
        }
        
        return { processes: completed, ganttChart };
    }
    
    static srtf(processes) {
        let currentTime = 0;
        const completed = [];
        const ganttChart = [];
        const readyQueue = [];
        const processList = processes.map(p => new Process(p.id, p.arrivalTime, p.burstTime, p.priority));
        
        while (completed.length < processList.length) {
            // Add arrived processes to ready queue
            for (const process of processList) {
                if (process.arrivalTime <= currentTime && 
                    !completed.includes(process) && 
                    !readyQueue.includes(process)) {
                    readyQueue.push(process);
                }
            }
            
            if (readyQueue.length === 0) {
                currentTime++;
                continue;
            }
            
            // Sort by remaining time (SRTF)
            readyQueue.sort((a, b) => a.remainingTime - b.remainingTime);
            const currentProcess = readyQueue[0];
            
            // Execute for 1 unit of time
            if (currentProcess.startTime === null) {
                currentProcess.startTime = currentTime;
            }
            
            currentProcess.remainingTime--;
            currentTime++;
            
            // Check if process completed
            if (currentProcess.remainingTime === 0) {
                currentProcess.completionTime = currentTime;
                currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime;
                currentProcess.waitingTime = currentProcess.turnaroundTime - currentProcess.burstTime;
                currentProcess.status = 'completed';
                
                // Remove from ready queue and add to completed
                const index = readyQueue.indexOf(currentProcess);
                readyQueue.splice(index, 1);
                completed.push(currentProcess);
            }
            
            // Update Gantt chart
            if (ganttChart.length === 0 || ganttChart[ganttChart.length - 1].process !== currentProcess.id) {
                ganttChart.push({
                    process: currentProcess.id,
                    start: currentTime - 1,
                    end: currentTime
                });
            } else {
                ganttChart[ganttChart.length - 1].end = currentTime;
            }
        }
        
        return { processes: completed, ganttChart };
    }
    
    static roundRobin(processes, timeQuantum) {
        let currentTime = 0;
        const completed = [];
        const ganttChart = [];
        const readyQueue = [];
        const processList = processes.map(p => new Process(p.id, p.arrivalTime, p.burstTime, p.priority));
        
        while (completed.length < processList.length) {
            // Add arrived processes to ready queue
            for (const process of processList) {
                if (process.arrivalTime <= currentTime && 
                    !completed.includes(process) && 
                    !readyQueue.includes(process) &&
                    process.remainingTime > 0) {
                    readyQueue.push(process);
                }
            }
            
            if (readyQueue.length === 0) {
                currentTime++;
                continue;
            }
            
            const currentProcess = readyQueue.shift();
            
            if (currentProcess.startTime === null) {
                currentProcess.startTime = currentTime;
            }
            
            // Execute for time quantum or until completion
            const executionTime = Math.min(timeQuantum, currentProcess.remainingTime);
            
            ganttChart.push({
                process: currentProcess.id,
                start: currentTime,
                end: currentTime + executionTime
            });
            
            currentProcess.remainingTime -= executionTime;
            currentTime += executionTime;
            
            // Add arrived processes during execution
            for (const process of processList) {
                if (process.arrivalTime <= currentTime && 
                    !completed.includes(process) && 
                    !readyQueue.includes(process) &&
                    process !== currentProcess &&
                    process.remainingTime > 0) {
                    readyQueue.push(process);
                }
            }
            
            // If process not completed, add back to ready queue
            if (currentProcess.remainingTime > 0) {
                readyQueue.push(currentProcess);
            } else {
                currentProcess.completionTime = currentTime;
                currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime;
                currentProcess.waitingTime = currentProcess.turnaroundTime - currentProcess.burstTime;
                currentProcess.status = 'completed';
                completed.push(currentProcess);
            }
        }
        
        return { processes: completed, ganttChart };
    }
    
    static priority(processes) {
        // Sort by arrival time first
        const sortedByArrival = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
        let currentTime = 0;
        const completed = [];
        const ganttChart = [];
        const readyQueue = [];
        
        while (completed.length < sortedByArrival.length) {
            // Add arrived processes to ready queue
            for (const process of sortedByArrival) {
                if (process.arrivalTime <= currentTime && 
                    !completed.includes(process) && 
                    !readyQueue.includes(process)) {
                    readyQueue.push(process);
                }
            }
            
            if (readyQueue.length === 0) {
                currentTime++;
                continue;
            }
            
            // Sort by priority (lower number = higher priority)
            readyQueue.sort((a, b) => a.priority - b.priority);
            const currentProcess = readyQueue.shift();
            
            currentProcess.startTime = currentTime;
            currentProcess.completionTime = currentTime + currentProcess.burstTime;
            currentProcess.turnaroundTime = currentProcess.completionTime - currentProcess.arrivalTime;
            currentProcess.waitingTime = currentProcess.startTime - currentProcess.arrivalTime;
            currentProcess.status = 'completed';
            
            ganttChart.push({
                process: currentProcess.id,
                start: currentTime,
                end: currentProcess.completionTime
            });
            
            currentTime = currentProcess.completionTime;
            completed.push(currentProcess);
        }
        
        return { processes: completed, ganttChart };
    }
}