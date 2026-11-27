const canvas = document.getElementById('node')
const nd = canvas.getContext('2d')
const popupClick = document.getElementById('popupClick')
const input = document.getElementById('inisial')

const NODE_RADIUS = 40;
const GRAPH_TOP = 150
const STORAGE_KEY = 'nodeGraph'

const nodes = new Map();
let nextNodeId = 1;
let pendingPosition = null;
let selectedNode = null;

const clearTop = GRAPH_TOP - NODE_RADIUS - 2
nd.clearRect(0, clearTop, canvas.width, canvas.height-clearTop)
nodes.forEach(drawNode)

function getPosition(event) {
    const rect = canvas.getBoundingClientRect()

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    }
}


function drawNode(node) {
    nd.save()

    nd.beginPath()
    nd.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2)
    nd.fillStyle = 'white';
    nd.fill();
    nd.strokeStyle = node.id === selectedNode ? 'blue' : 'black';
    nd.lineWidth = node.id === selectedNode ? 4 : 2;
    nd.stroke();

    nd.fillStyle = 'black';
    nd.font = '16px Arial';
    nd.textAlign = 'center';
    nd.textBaseline = 'middle';
    nd.fillText(node.label, node.x, node.y);

    nd.restore()
}

function checkNode (position) {
    for(const node of nodes.values()) {
        const distance = Math.hypot(
            position.x - node.x,
            position.y - node.y
        )
        if(distance <= NODE_RADIUS) {
            return node
        }
    }
    return null
}


nd.strokeStyle = 'black'
nd.beginPath()
nd.roundRect(400, 50, 800, 50, [40])
nd.stroke()

const tools = [
    { x: 420, src: 'assets/download.svg', label: 'Save Image', action: 'save' },
    { x: 600, src: 'assets/find_path.svg', label: 'Find Path', action: 'find' },
    { x: 770, src: 'assets/connect.svg', label: 'Connect', action: 'connect' },
    { x: 930, src: 'assets/delete.svg', label: 'Delete', action: 'delete' },
    { x: 1080, src: 'assets/empty.svg', label: 'Clear', action: 'clear' }
];

nd.font = '16px Arial';
nd.textBaseline = 'middle';
nd.fillStyle = 'black';



tools.forEach((tool) => {
    const icon = new Image();

    icon.onload = () => {
        nd.drawImage(icon, tool.x + 10, 62, 26, 26);
        nd.fillText(tool.label, tool.x + 44, 75);
    };
    icon.src = tool.src;
});


canvas.addEventListener('dblclick', (e) => {
    const position = getPosition(e)
    if (position.y < GRAPH_TOP) {
        return;
    }

    pendingPosition = position

    popupClick.style.left = `${e.clientX + 10}px`
    popupClick.style.top = `${e.clientY}px`
    input.value = ''
    popupClick.hidden = false
    input.focus()
})

document.getElementById('popupOk').addEventListener('click', (e) => {

    // if(popupClick.hidden || popupClick.contains(e.target)) {
    //     return
    // }


    const label = input.value.trim()

    if (!pendingPosition) {
        input.focus()
        return;
    }

    const node = {
        id: nextNodeId,
        label: label,
        x: pendingPosition.x,
        y: pendingPosition.y
    }

    // SELECT
    selectedNode = node.id;

    nodes.set(node.id, node);
    nextNodeId++

    drawNode(node)
    
    popupClick.hidden = true
    pendingPosition = null
    input.value = ''

})


canvas.addEventListener('click', (e) => {
    const click = getPosition(e)
    const previous = nodes.get(selectedNode)
    const select = checkNode(click)

    selectedNode = select ? select.id : null

    if(previous) {
        drawNode(previous)
    }

    if(select) {
        drawNode(select)
    }
})
