// ==========================================================================
// SKILL WEB NETWORK VISUALIZATION
// ==========================================================================

class SkillWebVisualization {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width = this.canvas.offsetWidth;
        this.height = this.canvas.height = this.canvas.offsetHeight;
        
        this.nodes = [];
        this.links = [];
        this.categories = [
            {
                name: 'Animal Techniques',
                color: '#3498DB',
                skills: ['Mouse handling and breeding', 'Tail vein injections', 'Isolation of fetal liver, tibia, femur, spleen']
            },
            {
                name: 'Imaging & Histology',
                color: '#5DADE2',
                skills: ['Confocal microscopy', 'Fluorescence microscopy', 'Immunohistochemistry on cryofixed bone tissue']
            },
            {
                name: 'Laboratory Techniques',
                color: '#76D7C4',
                skills: ['FACS', 'MACS', 'Seahorse Flux Analysis', 'PCR, qRT-PCR, ELISA', 'HPTLC, Western Blot', 'Microbial isolation and culturing']
            },
            {
                name: 'Software & Data',
                color: '#A3E4D7',
                skills: ['GraphPad Prism', 'ImageJ', 'OpenComet', 'EndNote', 'Microsoft Excel', 'R Studio']
            }
        ];
        
        this.selectedCategory = null;
        this.isDragging = false;
        this.draggedNode = null;
        this.mouse = { x: 0, y: 0 };
        
        this.init();
        this.animate();
        this.bindEvents();
    }
    
    init() {
        // Create category nodes
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = Math.min(this.width, this.height) * 0.25;
        
        this.categories.forEach((category, index) => {
            const angle = (index * 2 * Math.PI) / this.categories.length;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            
            this.nodes.push({
                x, y,
                originalX: x,
                originalY: y,
                radius: 40,
                category: category.name,
                color: category.color,
                type: 'category',
                skills: category.skills,
                isCategory: true
            });
        });
        
        // Create skill nodes for each category
        this.categories.forEach((category, catIndex) => {
            const categoryNode = this.nodes[catIndex];
            const skillCount = category.skills.length;
            const skillRadius = 80;
            
            category.skills.forEach((skill, skillIndex) => {
                const angle = (skillIndex * 2 * Math.PI) / skillCount;
                const x = categoryNode.x + skillRadius * Math.cos(angle);
                const y = categoryNode.y + skillRadius * Math.sin(angle);
                
                const nodeIndex = this.nodes.length;
                this.nodes.push({
                    x, y,
                    originalX: x,
                    originalY: y,
                    radius: 25,
                    name: skill,
                    category: category.name,
                    color: this.lightenColor(category.color, 30),
                    type: 'skill',
                    parentIndex: catIndex
                });
                
                // Create link to parent category
                this.links.push({
                    source: catIndex,
                    target: nodeIndex,
                    strength: 0.8
                });
            });
        });
        
        // Create inter-category links
        for (let i = 0; i < this.categories.length; i++) {
            for (let j = i + 1; j < this.categories.length; j++) {
                const strength = Math.random() * 0.3 + 0.2; // Random strength between 0.2 and 0.5
                this.links.push({
                    source: i,
                    target: j,
                    strength: strength,
                    type: 'category'
                });
            }
        }
        
        // Create cross-category skill links
        for (let i = this.categories.length; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];
                
                // Link skills from different categories occasionally
                if (nodeA.category !== nodeB.category && Math.random() > 0.7) {
                    this.links.push({
                        source: i,
                        target: j,
                        strength: 0.3,
                        type: 'cross-category'
                    });
                }
            }
        }
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        
        return "#" + (
            0x1000000 +
            (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)
        ).toString(16).slice(1);
    }
    
    bindEvents() {
        // Mouse move
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
            
            if (this.isDragging && this.draggedNode) {
                this.draggedNode.x = this.mouse.x;
                this.draggedNode.y = this.mouse.y;
            } else {
                // Check for hover
                this.nodes.forEach(node => {
                    const dx = this.mouse.x - node.x;
                    const dy = this.mouse.y - node.y;
                    node.isHovered = Math.sqrt(dx * dx + dy * dy) < node.radius;
                });
            }
        });
        
        // Mouse down
        this.canvas.addEventListener('mousedown', (e) => {
            for (let i = this.nodes.length - 1; i >= 0; i--) {
                const node = this.nodes[i];
                const dx = this.mouse.x - node.x;
                const dy = this.mouse.y - node.y;
                
                if (Math.sqrt(dx * dx + dy * dy) < node.radius) {
                    this.isDragging = true;
                    this.draggedNode = node;
                    break;
                }
            }
        });
        
        // Mouse up
        this.canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
            this.draggedNode = null;
        });
        
        // Reset view button
        const resetButton = document.getElementById('resetView');
        if (resetButton) {
            resetButton.addEventListener('click', () => {
                this.resetView();
            });
        }
        
        // Category highlight buttons
        this.categories.forEach((category, index) => {
            const button = document.getElementById(`highlight${category.name.replace(/\s+/g, '')}`);
            if (button) {
                button.addEventListener('click', () => {
                    this.highlightCategory(category.name);
                });
            }
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.width = this.canvas.width = this.canvas.offsetWidth;
            this.height = this.canvas.height = this.canvas.offsetHeight;
            this.init();
        });
    }
    
    resetView() {
        this.selectedCategory = null;
        this.nodes.forEach(node => {
            node.x = node.originalX;
            node.y = node.originalY;
        });
    }
    
    highlightCategory(categoryName) {
        this.selectedCategory = categoryName;
        
        // Center the selected category
        const categoryNode = this.nodes.find(node => 
            node.isCategory && node.category === categoryName
        );
        
        if (categoryNode) {
            const offsetX = this.width / 2 - categoryNode.x;
            const offsetY = this.height / 2 - categoryNode.y;
            
            this.nodes.forEach(node => {
                node.x += offsetX;
                node.y += offsetY;
                node.originalX = node.x;
                node.originalY = node.y;
            });
        }
    }
    
    drawNode(node) {
        // Draw glow effect for hovered nodes
        if (node.isHovered || (this.selectedCategory && node.category === this.selectedCategory)) {
            const gradient = this.ctx.createRadialGradient(
                node.x, node.y, node.radius,
                node.x, node.y, node.radius * 2
            );
            gradient.addColorStop(0, node.color + '80');
            gradient.addColorStop(1, node.color + '00');
            
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius * 2, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        }
        
        // Draw node
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        
        // Gradient fill for nodes
        const nodeGradient = this.ctx.createRadialGradient(
            node.x - node.radius / 3, node.y - node.radius / 3, 0,
            node.x, node.y, node.radius
        );
        
        if (this.selectedCategory && node.category === this.selectedCategory) {
            nodeGradient.addColorStop(0, this.lightenColor(node.color, 40));
            nodeGradient.addColorStop(1, node.color);
        } else if (node.isHovered) {
            nodeGradient.addColorStop(0, this.lightenColor(node.color, 30));
            nodeGradient.addColorStop(1, node.color);
        } else {
            nodeGradient.addColorStop(0, this.lightenColor(node.color, 20));
            nodeGradient.addColorStop(0.8, node.color);
            nodeGradient.addColorStop(1, this.lightenColor(node.color, -20));
        }
        
        this.ctx.fillStyle = nodeGradient;
        this.ctx.fill();
        
        // Draw border
        this.ctx.strokeStyle = this.selectedCategory && node.category === this.selectedCategory 
            ? '#FFFFFF' 
            : this.lightenColor(node.color, -10);
        this.ctx.lineWidth = node.isCategory ? 3 : 2;
        this.ctx.stroke();
        
        // Draw node label
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = node.isCategory ? 'bold 14px Inter' : '12px Inter';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        if (node.isCategory) {
            this.ctx.fillText(node.category, node.x, node.y);
        } else if (node.isHovered) {
            // Show skill name on hover
            this.ctx.fillStyle = '#2C3E50';
            this.ctx.font = '11px Inter';
            const words = node.name.split(' ');
            let lines = [];
            let currentLine = words[0];
            
            for (let i = 1; i < words.length; i++) {
                const testLine = currentLine + ' ' + words[i];
                const metrics = this.ctx.measureText(testLine);
                
                if (metrics.width < node.radius * 2.5) {
                    currentLine = testLine;
                } else {
                    lines.push(currentLine);
                    currentLine = words[i];
                }
            }
            lines.push(currentLine);
            
            lines.forEach((line, index) => {
                this.ctx.fillText(line, node.x, node.y - (lines.length - 1) * 6 + index * 12);
            });
        } else {
            // Draw abbreviation or icon for skills
            const firstLetters = node.name.split(' ').map(word => word[0]).join('');
            this.ctx.fillText(firstLetters.substring(0, 3), node.x, node.y);
        }
    }
    
    drawLink(link) {
        const source = this.nodes[link.source];
        const target = this.nodes[link.target];
        
        if (!source || !target) return;
        
        // Calculate line properties based on link type
        let lineWidth, opacity;
        
        if (link.type === 'category') {
            lineWidth = 3 * link.strength;
            opacity = 0.3;
        } else if (link.type === 'cross-category') {
            lineWidth = 1.5;
            opacity = 0.2;
        } else {
            lineWidth = 2 * link.strength;
            opacity = 0.4;
        }
        
        // Highlight links to selected category
        if (this.selectedCategory) {
            if (source.category === this.selectedCategory || target.category === this.selectedCategory) {
                lineWidth *= 1.5;
                opacity = 0.6;
            } else {
                opacity *= 0.3;
            }
        }
        
        // Create gradient for link
        const gradient = this.ctx.createLinearGradient(source.x, source.y, target.x, target.y);
        gradient.addColorStop(0, source.color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
        gradient.addColorStop(1, target.color + Math.round(opacity * 255).toString(16).padStart(2, '0'));
        
        // Draw link
        this.ctx.beginPath();
        this.ctx.moveTo(source.x, source.y);
        this.ctx.lineTo(target.x, target.y);
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();
        
        // Draw direction indicator for category links
        if (link.type === 'category') {
            const midX = (source.x + target.x) / 2;
            const midY = (source.y + target.y) / 2;
            const angle = Math.atan2(target.y - source.y, target.x - source.x);
            
            this.ctx.save();
            this.ctx.translate(midX, midY);
            this.ctx.rotate(angle);
            
            this.ctx.beginPath();
            this.ctx.moveTo(-5, -3);
            this.ctx.lineTo(5, 0);
            this.ctx.lineTo(-5, 3);
            this.ctx.closePath();
            this.ctx.fillStyle = source.color + 'A0';
            this.ctx.fill();
            
            this.ctx.restore();
        }
    }
    
    updatePhysics() {
        // Simple force-directed layout
        const repulsionStrength = 1000;
        const springStrength = 0.05;
        const springLength = 100;
        const centerStrength = 0.001;
        
        // Calculate repulsive forces
        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                const nodeA = this.nodes[i];
                const nodeB = this.nodes[j];
                
                const dx = nodeB.x - nodeA.x;
                const dy = nodeB.y - nodeA.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    // Avoid same category nodes clustering too much
                    const force = (nodeA.category === nodeB.category && !nodeA.isCategory) 
                        ? repulsionStrength * 1.5 / distance 
                        : repulsionStrength / distance;
                    
                    const fx = force * dx / distance;
                    const fy = force * dy / distance;
                    
                    nodeA.x -= fx;
                    nodeA.y -= fy;
                    nodeB.x += fx;
                    nodeB.y += fy;
                }
            }
        }
        
        // Calculate attractive forces for links
        this.links.forEach(link => {
            const source = this.nodes[link.source];
            const target = this.nodes[link.target];
            
            const dx = target.x - source.x;
            const dy = target.y - source.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                const force = (distance - springLength) * springStrength * link.strength;
                const fx = force * dx / distance;
                const fy = force * dy / distance;
                
                source.x += fx;
                source.y += fy;
                target.x -= fx;
                target.y -= fy;
            }
        });
        
        // Center force
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        this.nodes.forEach(node => {
            if (node.isCategory) {
                // Stronger center force for categories
                const dx = centerX - node.x;
                const dy = centerY - node.y;
                node.x += dx * centerStrength * 2;
                node.y += dy * centerStrength * 2;
            } else {
                // Weaker center force for skills
                const dx = centerX - node.x;
                const dy = centerY - node.y;
                node.x += dx * centerStrength * 0.5;
                node.y += dy * centerStrength * 0.5;
            }
        });
        
        // Boundary constraints
        const margin = 50;
        this.nodes.forEach(node => {
            node.x = Math.max(margin, Math.min(this.width - margin, node.x));
            node.y = Math.max(margin, Math.min(this.height - margin, node.y));
        });
    }
    
    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Update physics (except for dragged node)
        if (!this.isDragging) {
            this.updatePhysics();
        }
        
        // Draw background grid
        this.drawGrid();
        
        // Draw links
        this.links.forEach(link => this.drawLink(link));
        
        // Draw nodes
        this.nodes.forEach(node => this.drawNode(node));
        
        // Draw info panel for hovered node
        const hoveredNode = this.nodes.find(node => node.isHovered);
        if (hoveredNode && !hoveredNode.isCategory) {
            this.drawInfoPanel(hoveredNode);
        }
        
        requestAnimationFrame(() => this.animate());
    }
    
    drawGrid() {
        const gridSize = 50;
        this.ctx.strokeStyle = 'rgba(52, 152, 219, 0.05)';
        this.ctx.lineWidth = 1;
        
        // Vertical lines
        for (let x = 0; x < this.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y < this.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }
    
    drawInfoPanel(node) {
        const panelWidth = 250;
        const panelHeight = 120;
        const padding = 15;
        
        let panelX = node.x + node.radius + 20;
        let panelY = node.y - panelHeight / 2;
        
        // Adjust position if near right edge
        if (panelX + panelWidth > this.width) {
            panelX = node.x - node.radius - panelWidth - 20;
        }
        
        // Adjust position if near bottom edge
        if (panelY + panelHeight > this.height) {
            panelY = this.height - panelHeight - padding;
        }
        
        // Adjust position if near top edge
        if (panelY < padding) {
            panelY = padding;
        }
        
        // Draw panel background
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        this.ctx.strokeStyle = node.color;
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.roundRect(panelX, panelY, panelWidth, panelHeight, 8);
        this.ctx.fill();
        this.ctx.stroke();
        
        // Draw panel shadow
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 2;
        this.ctx.fill();
        this.ctx.shadowColor = 'transparent';
        
        // Draw skill name
        this.ctx.fillStyle = '#2C3E50';
        this.ctx.font = 'bold 14px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(node.name, panelX + padding, panelY + padding + 15);
        
        // Draw category
        this.ctx.fillStyle = node.color;
        this.ctx.font = '12px Inter';
        this.ctx.fillText(`Category: ${node.category}`, panelX + padding, panelY + padding + 35);
        
        // Draw description
        this.ctx.fillStyle = '#7F8C8D';
        this.ctx.font = '11px Inter';
        
        let description = 'Technical expertise in biomedical research methodology. ';
        description += 'Click and drag to explore connections.';
        
        this.wrapText(description, panelX + padding, panelY + padding + 55, panelWidth - padding * 2, 11);
    }
    
    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let lineCount = 0;
        
        for (let n = 0; n < words.length; n++) {
            const testLine = line + words[n] + ' ';
            const metrics = this.ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && n > 0) {
                this.ctx.fillText(line, x, y + lineCount * lineHeight);
                line = words[n] + ' ';
                lineCount++;
            } else {
                line = testLine;
            }
        }
        
        this.ctx.fillText(line, x, y + lineCount * lineHeight);
    }
}

// Initialize skill web when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('skillWebCanvas')) {
        new SkillWebVisualization('skillWebCanvas');
    }
});