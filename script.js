const canvas = document.getElementById('node')
const nd = canvas.getContext('2d')
const popupClick = document.getElementById('popupClick')
const popupDistance = document.getElementById('popupDistance')
const input = document.getElementById('inisial')
const distanceInput = document.getElementById('distance')

const NODE_RADIUS = 40;
const GRAPH_TOP = 150
const STORAGE_KEY = 'nodeGraph'

const nodes = new Map();
let condel = false;
let nextNodeId = 1;
let pendingPosition = null;
let selectedNode = null;
let modeConnect = false;
let sourceNode = null;

let edges = []

let pendingEdge = null;


const clearTop = GRAPH_TOP - NODE_RADIUS - 2
nd.clearRect(0, clearTop, canvas.width, canvas.height - clearTop)
nodes.forEach(drawNode)

function getPosition(event) {
    const rect = canvas.getBoundingClientRect()

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    }
}
nd.fillStyle = 'white'
nd.fillRect(0, 0, canvas.width, canvas.height)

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
    nd.fillStyle = node.id === selectedNode ? 'blue' : 'black';
    nd.fillText(node.label, node.x, node.y);

    nd.restore()
}

function drawEdges() {
    for (const edge of edges) {
        const from = nodes.get(edge.from);
        const to = nodes.get(edge.to);

        if (!from || !to) continue;

        nd.beginPath();
        nd.moveTo(from.x, from.y);
        nd.lineTo(to.x, to.y);
        nd.strokeStyle = 'black';
        nd.lineWidth = 2;
        nd.stroke();


        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;

        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const lineLength = Math.hypot(dx, dy);

        if (lineLength === 0) continue;

        // offsetX artinya jarak dari label ke garis
        const offsetX = 12;
        const labelX = midX - (dy / lineLength) * offsetX;
        const labelY = midY + (dx / lineLength) * offsetX;

        nd.save();
        nd.font = '16px Arial';
        nd.textAlign = 'center';
        nd.textBaseline = 'middle';
        nd.fillStyle = 'black';
        nd.fillText(String(edge.distance), labelX, labelY);
        nd.restore();
    }
}

function checkNode(position) {
    for (const node of nodes.values()) {
        const distance = Math.hypot(
            position.x - node.x,
            position.y - node.y
        )
        if (distance <= NODE_RADIUS) {
            return node
        }
    }
    return null
}

const tools = [
    { x: 420, src: 'assets/download.svg', label: 'Save Image' },
    { x: 600, src: 'assets/find_path.svg', label: 'Find Path' },
    { x: 770, src: 'assets/connect.svg', label: 'Connect' },
    { x: 930, src: 'assets/delete.svg', label: 'Delete' },
    { x: 1080, src: 'assets/empty.svg', label: 'Clear' }
];


nd.font = '16px Arial';
nd.textBaseline = 'middle';
nd.fillStyle = 'black';

const TOOLS_WIDTH = 26;
const TOOLS_HEIGHT = 26;
const TOOLS_TEXT = 75;


function drawTools() {

    nd.clearRect(400, 50, 800, 50);

    nd.fillStyle = 'white'
    nd.fillRect(400, 50, 800, 50);

    nd.beginPath();
    nd.roundRect(400, 50, 800, 50, [40]);
    nd.strokeStyle = 'black';
    nd.stroke();

    nd.fillStyle = 'black'
    tools.forEach((tool) => {
        if (!tool.icon.complete) return;

        const isConDel =
            tool.label === 'Connect' || tool.label === 'Delete';

        nd.save();
        nd.globalAlpha = isConDel && !condel ? 0.3 : 1;

        nd.drawImage(tool.icon, tool.x + 10, 62, TOOLS_WIDTH, TOOLS_HEIGHT);
        nd.fillText(tool.label, tool.x + 44, TOOLS_TEXT);

        nd.restore();
    });
}

tools.forEach((tool) => {
    tool.icon = new Image();
    tool.icon.onload = drawTools;
    tool.icon.src = tool.src;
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



document.getElementById('popupOk').addEventListener('click', () => {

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

function renderin() {
    nd.fillStyle = 'white'
    nd.fillRect(0, clearTop, canvas.width, canvas.height - clearTop)

    drawEdges()
    nodes.forEach(drawNode)
}

let dragging = null;
let offsetX = 0
let offsetY = 0


canvas.addEventListener('mousedown', (e) => {
    const p = getPosition(e)
    dragging = checkNode(p)

    if (!dragging) return

    selectedNode = dragging.id;
    condel = true;
    offsetX = p.x - dragging.x;
    offsetY = p.y - dragging.y;

    renderin()
    drawTools()
})

canvas.addEventListener('mousemove', (e) => {
    if (!dragging) return

    const p = getPosition(e)
    dragging.x = p.x - offsetX;
    dragging.y = p.y - offsetY;

    renderin()
})

window.addEventListener('mouseup', () => {
    dragging = null;
})



canvas.addEventListener('click', (e) => {
    const click = getPosition(e)
    const select = checkNode(click)


    // 770 + 10 + TOOLS_WIDTH, 62 + TOOLS_HEIGHT

    const isSave =
        click.x >= 420 &&
        click.x <= 420 + 44 + TOOLS_TEXT &&
        click.y >= 62 &&
        click.y <= 62 + TOOLS_HEIGHT;

    const isFind =
        click.x >= 600 &&
        click.x <= 600 + 44 + TOOLS_TEXT &&
        click.y >= 62 &&
        click.y <= 62 + TOOLS_HEIGHT;

    const isConnect =
        click.x >= 770 &&
        click.x <= 770 + 44 + TOOLS_TEXT &&
        click.y >= 62 &&
        click.y <= 62 + TOOLS_HEIGHT;

    const isDelete =
        click.x >= 930 &&
        click.x <= 930 + 44 + TOOLS_TEXT &&
        click.y >= 62 &&
        click.y <= 62 + TOOLS_HEIGHT;

    const isClear =
        click.x >= 1080 &&
        click.x <= 1080 + 44 + TOOLS_TEXT &&
        click.y >= 62 &&
        click.y <= 62 + TOOLS_HEIGHT;


    if (isSave) {

        const image = canvas.toDataURL('image/png')

        const link = document.createElement('a')
        link.href = image
        link.download = 'image-canvas.png'
        link.click();
        return;
    }

    if (isFind) {
        //
    }


    // conncet dan delete
    if (isConnect || isDelete) {

        if (!condel) return;

        // connect
        if (isConnect) {
            nd.save();
            nd.font = 'bold 28px Arial';
            nd.textAlign = 'center';
            nd.fillStyle = 'black';
            nd.fillText('Choose target node', 800, 145);
            nd.restore();


            modeConnect = true;
            sourceNode = selectedNode;
        }
        // delete
        if (isDelete) {
            const deleteId = selectedNode;
            nodes.delete(deleteId);
            edges = edges.filter(
                edge => edge.from != deleteId && edge.to != deleteId
            );
            selectedNode = null;
            condel = false;
            renderin()
            drawTools()
        }
        return;
    }

    // clear
    if (isClear) {
        nodes.clear()
        edges = []
        selectedNode = null
        modeConnect = false
        condel = false

        nd.fillStyle = 'white'
        nd.fillRect(0, clearTop, canvas.width, canvas.height - clearTop)
        drawTools()
        return;
    }

    if (modeConnect) {

        if (!select) return;

        const source = nodes.get(sourceNode)

        if (!source) {
            modeConnect = false;
            sourceNode = null;
            return;
        }

        if (select.id === sourceNode) {
            alert('Cannot connect to itself')

            return;
        }

        pendingEdge = {
            from: sourceNode,
            to: select.id
        };

        modeConnect = false;
        sourceNode = null;

        distanceInput.value = ''
        popupDistance.style.left = `${e.clientX + 10}px`
        popupDistance.style.top = `${e.clientY}px`
        popupDistance.hidden = false;

        return;

    }

    selectedNode = select ? select.id : null;
    condel = Boolean(select);

    renderin()
    drawTools()
})

document.getElementById('popupDistanceOk').addEventListener('click', () => {
    const value = distanceInput.value.trim()
    const distance = Number(value)

    if (value === '' || !Number.isFinite(distance) || distance < 0) {
        alert('Please enter a valid distance')
        distanceInput.focus()
        return;
    }

    if (!pendingEdge) return;

    edges.push({
        from: pendingEdge.from,
        to: pendingEdge.to,
        distance: distance
    });

    pendingEdge = null;
    popupDistance.hidden = true;

    renderin()
})
