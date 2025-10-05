class Visualization {
    static updateProcessTable(processes) {
        const tableBody = document.getElementById('process-table-body');
        
        if (processes.length === 0) {
            tableBody.innerHTML = '<tr class="no-processes"><td colspan="7">No processes added yet</td></tr>';
            return;
        }
        
        tableBody.innerHTML = '';
        
        processes.forEach(process => {
            const row = document.createElement('tr');
            
            // Determine status class
            let statusClass = 'status-waiting';
            if (process.status === 'running') statusClass = 'status-running';
            if (process.status === 'completed') statusClass = 'status-completed';
            
            row.innerHTML = `
                <td><strong>${process.id}</strong></td>
                <td>${process.arrivalTime}</td>
                <td>${process.burstTime}</td>
                <td>${process.priority}</td>
                <td class="${statusClass}">${process.status || 'waiting'}</td>
                <td>${process.waitingTime || 0}</td>
                <td>${process.turnaroundTime || 0}</td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    static updateReadyQueue(processes) {
        const queueDisplay = document.getElementById('queue-display');
        
        const waitingProcesses = processes.filter(p => p.status !== 'completed');
        
        if (waitingProcesses.length === 0) {
            queueDisplay.innerHTML = '<div class="empty-queue"><span>No processes in queue</span></div>';
            return;
        }
        
        queueDisplay.innerHTML = '';
        
        waitingProcesses.forEach(process => {
            const processElement = document.createElement('div');
            processElement.className = 'process-item';
            processElement.textContent = process.id;
            processElement.title = `Arrival: ${process.arrivalTime}, Burst: ${process.burstTime}, Priority: ${process.priority}`;
            queueDisplay.appendChild(processElement);
        });
    }
    
    static updateGanttChart(ganttChart) {
        const ganttDisplay = document.getElementById('gantt-display');
        
        if (ganttChart.length === 0) {
            ganttDisplay.innerHTML = '<div class="empty-gantt"><span>Simulation not started</span></div>';
            return;
        }
        
        ganttDisplay.innerHTML = '';
        
        ganttChart.forEach(segment => {
            const segmentElement = document.createElement('div');
            segmentElement.className = 'gantt-item';
            segmentElement.textContent = segment.process;
            segmentElement.setAttribute('data-start', segment.start);
            segmentElement.setAttribute('data-end', segment.end);
            
            // Add tooltip with more information
            segmentElement.title = `Process: ${segment.process}\nTime: ${segment.start} - ${segment.end}\nDuration: ${segment.end - segment.start}`;
            
            ganttDisplay.appendChild(segmentElement);
        });
        
        // Scroll to end
        ganttDisplay.scrollLeft = ganttDisplay.scrollWidth;
    }
    
    static updateStats(processes, totalTime) {
        if (processes.length === 0) {
            document.getElementById('avg-waiting').textContent = '0';
            document.getElementById('avg-turnaround').textContent = '0';
            document.getElementById('throughput').textContent = '0';
            return;
        }
        
        const completedProcesses = processes.filter(p => p.status === 'completed');
        
        if (completedProcesses.length === 0) return;
        
        const avgWaiting = completedProcesses.reduce((sum, p) => sum + (p.waitingTime || 0), 0) / completedProcesses.length;
        const avgTurnaround = completedProcesses.reduce((sum, p) => sum + (p.turnaroundTime || 0), 0) / completedProcesses.length;
        const throughput = totalTime > 0 ? completedProcesses.length / totalTime : 0;
        
        document.getElementById('avg-waiting').textContent = avgWaiting.toFixed(2);
        document.getElementById('avg-turnaround').textContent = avgTurnaround.toFixed(2);
        document.getElementById('throughput').textContent = throughput.toFixed(2);
    }
    
    static updateAlgorithmExplanation(algorithm) {
        const explanationDiv = document.getElementById('algorithm-explanation');
        
        const explanations = {
            fcfs: `
                <h4>First Come First Serve (FCFS)</h4>
                <p><strong>How it works:</strong> Processes are executed in the exact order they arrive in the ready queue. The first process to arrive is the first to get CPU time.</p>
                
                <p><strong>Key Characteristics:</strong></p>
                <ul>
                    <li><strong>Non-preemptive:</strong> Once a process starts, it runs to completion</li>
                    <li><strong>Simple:</strong> Easy to understand and implement</li>
                    <li><strong>Convoy Effect:</strong> Short processes may wait behind long ones</li>
                    <li><strong>Fairness:</strong> Provides fair treatment in terms of arrival order</li>
                </ul>
                
                <p><strong>Best for:</strong> Batch systems where simplicity is preferred over performance</p>
                <p><strong>Average Waiting Time:</strong> Often quite high due to convoy effect</p>
            `,
            sjf: `
                <h4>Shortest Job First (SJF)</h4>
                <p><strong>How it works:</strong> The process with the smallest burst time (execution time) is selected next from the ready queue.</p>
                
                <p><strong>Key Characteristics:</strong></p>
                <ul>
                    <li><strong>Can be preemptive or non-preemptive</strong></li>
                    <li><strong>Optimal:</strong> Provides minimum average waiting time</li>
                    <li><strong>Starvation:</strong> Long processes may never get CPU time</li>
                    <li><strong>Practical Challenge:</strong> Difficult to know burst time in advance</li>
                </ul>
                
                <p><strong>Best for:</strong> Batch systems where job lengths are known in advance</p>
                <p><strong>Optimality:</strong> Proven optimal for minimizing average waiting time</p>
            `,
            srtf: `
                <h4>Shortest Remaining Time First (SRTF)</h4>
                <p><strong>How it works:</strong> Preemptive version of SJF. The process with the smallest remaining burst time is always selected.</p>
                
                <p><strong>Key Characteristics:</strong></p>
                <ul>
                    <li><strong>Preemptive:</strong> Can interrupt running processes</li>
                    <li><strong>Better Response:</strong> Improved response time over SJF</li>
                    <li><strong>Overhead:</strong> More context switching than non-preemptive</li>
                    <li><strong>Starvation:</strong> Long processes can still starve</li>
                </ul>
                
                <p><strong>Best for:</strong> Interactive systems where response time matters</p>
                <p><strong>Trade-off:</strong> Better response time at the cost of more overhead</p>
            `,
            rr: `
                <h4>Round Robin (RR)</h4>
                <p><strong>How it works:</strong> Each process gets a small unit of CPU time (time quantum), then moves to the back of the ready queue.</p>
                
                <p><strong>Key Characteristics:</strong></p>
                <ul>
                    <li><strong>Preemptive:</strong> Time-slicing based scheduling</li>
                    <li><strong>Fair:</strong> Every process gets equal CPU time share</li>
                    <li><strong>Quantum Dependent:</strong> Performance depends on time quantum size</li>
                    <li><strong>No Starvation:</strong> Every process gets regular CPU time</li>
                </ul>
                
                <p><strong>Best for:</strong> Time-sharing systems and interactive environments</p>
                <p><strong>Quantum Choice:</strong> Too large → approaches FCFS, Too small → high overhead</p>
            `,
            priority: `
                <h4>Priority Scheduling</h4>
                <p><strong>How it works:</strong> Processes are executed based on their priority. Higher priority (lower number) processes run first.</p>
                
                <p><strong>Key Characteristics:</strong></p>
                <ul>
                    <li><strong>Can be preemptive or non-preemptive</strong></li>
                    <li><strong>Priority-based:</strong> Important processes get preference</li>
                    <li><strong>Starvation:</strong> Low priority processes may never run</li>
                    <li><strong>Aging:</strong> Can increase priority of waiting processes over time</li>
                </ul>
                
                <p><strong>Best for:</strong> Systems where process importance varies significantly</p>
                <p><strong>Solution to Starvation:</strong> Implement aging to prevent indefinite waiting</p>
            `
        };
        
        explanationDiv.innerHTML = explanations[algorithm] || '<p>Select an algorithm to see its detailed explanation and characteristics.</p>';
    }
}