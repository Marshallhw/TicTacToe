const board = document.querySelector('#board')
const prevModeBtn = document.querySelector('#prevModeBtn')
const nextModeBtn = document.querySelector('#nextModeBtn')
const modeLabel = document.querySelector('#modeLabel')
const titleHeader = document.querySelector('#titleHeader')
const xPlayerDisplay = document.querySelector('#xPlayerDisplay')
const oPlayerDisplay = document.querySelector('#oPlayerDisplay')
const restartBtn = document.querySelector('#restartBtn')

// Initialize variables for the game
let player = 'X'
let isPauseGame = false
let isGameStart = false

// Game modes: board size and how many marks in a row are needed to win
const modes = [
    { size: 3, inARow: 3 },
    { size: 5, inARow: 4 },
    { size: 7, inARow: 5 }
]
let modeIndex = 0
let cells = []
let inputCells = []
let winConditions = []
let computerTimer = null

// Generate every winning line (rows, columns, diagonals)
function createWinConditions(size, length) {
    const conditions = []
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]]

    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            for (const [dRow, dCol] of directions) {
                const endRow = row + dRow * (length - 1)
                const endCol = col + dCol * (length - 1)
                if (endRow >= size || endCol < 0 || endCol >= size) continue

                conditions.push(Array.from({ length }, (_, i) =>
                    (row + dRow * i) * size + col + dCol * i
                ))
            }
        }
    }
    return conditions
}

// Build the board for the selected mode
function buildBoard() {
    const { size, inARow } = modes[modeIndex]

    board.innerHTML = ''
    board.classList.toggle('big', size > 3)
    board.style.setProperty('--size', size)
    modeLabel.textContent = `${size} x ${size}`

    cells = Array.from({ length: size * size }, (_, index) => {
        const cell = document.createElement('div')
        cell.className = 'cell'
        // Add click event listener to each cell
        cell.addEventListener('click', () => tapCell(cell, index))
        board.appendChild(cell)
        return cell
    })
    inputCells = Array(size * size).fill('')
    winConditions = createWinConditions(size, inARow)
}

function changeMode(step) {
    modeIndex = (modeIndex + step + modes.length) % modes.length
    resetGame()
    buildBoard()
}

function tapCell(cell, index) {
    // Ensure cell is empty and game isn't paused
    if (cell.textContent == '' &&
        !isPauseGame
    ) {
        isGameStart = true
        updateCell(cell, index)

        // Do a random pick if there are no results
        if (!checkWinner()) {
            changePlayer()
            randomPick()
        }
    }
}

function updateCell(cell, index) {
    cell.textContent = player
    inputCells[index] = player
    cell.style.color = (player == 'X') ? '#1892EA' : '#A737FF'
}

function changePlayer() {
    player = (player == 'X') ? 'O' : 'X'
}

function randomPick() {
    // Pause the game to allow Computer to pick
    isPauseGame = true

    computerTimer = setTimeout(() => {
        computerTimer = null
        let randomIndex
        do {
            // Pick a random index
            randomIndex = Math.floor(Math.random() * inputCells.length)
        } while (
            // Ensure the chosen cell is empty
            inputCells[randomIndex] != ''
        )

        // Update the cell with Computer move
        updateCell(cells[randomIndex], randomIndex, player)
        // Check if Computer not won
        if (!checkWinner()) {
            changePlayer()
            // Swith back to Human player
            isPauseGame = false
            return
        }
        player = (player == 'X') ? 'O' : 'X'
    }, 1000) // Delay Computer move by 1 second
}

function checkWinner() {
    for (const condition of winConditions) {
        // Check each winning condition
        if (condition.every(index => inputCells[index] == player)) {
            declareWinner(condition)
            return true
        }
    }

    // Check for a draw (if all cells are filled)
    if (inputCells.every(cell => cell != '')) {
        declareDraw()
        return true
    }
}

function declareWinner(winningIndices) {
    titleHeader.textContent = `${player} Win`
    isPauseGame = true

    // Highlight winning cells
    winningIndices.forEach((index) =>
        cells[index].style.background = '#2A2343'
    )

    restartBtn.style.visibility = 'visible'
}

function declareDraw() {
    titleHeader.textContent = 'Draw!'
    isPauseGame = true
    restartBtn.style.visibility = 'visible'
}

function choosePlayer(selectedPlayer) {
    // Ensure the game hasn't started
    if (!isGameStart) {
        // Override the selected player value
        player = selectedPlayer
        if (player == 'X') {
            // Hightlight X display
            xPlayerDisplay.classList.add('player-active')
            oPlayerDisplay.classList.remove('player-active')
        } else {
            // Hightlight O display
            xPlayerDisplay.classList.remove('player-active')
            oPlayerDisplay.classList.add('player-active')
        }
    }
}

function resetGame() {
    // Cancel a pending Computer move and give the turn back to the Human
    if (computerTimer !== null) {
        clearTimeout(computerTimer)
        computerTimer = null
        changePlayer()
    }
    restartBtn.style.visibility = 'hidden'
    inputCells.fill('')
    cells.forEach(cell => {
        cell.textContent = ''
        cell.style.background = ''
    })
    isPauseGame = false
    isGameStart = false
    titleHeader.textContent = 'Choose'
}

restartBtn.addEventListener('click', resetGame)
prevModeBtn.addEventListener('click', () => changeMode(-1))
nextModeBtn.addEventListener('click', () => changeMode(1))

buildBoard()