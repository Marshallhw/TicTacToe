const board = document.querySelector('#board')
const prevModeBtn = document.querySelector('#prevModeBtn')
const nextModeBtn = document.querySelector('#nextModeBtn')
const modeLabel = document.querySelector('#modeLabel')
const titleHeader = document.querySelector('#titleHeader')
const xPlayerDisplay = document.querySelector('#xPlayerDisplay')
const oPlayerDisplay = document.querySelector('#oPlayerDisplay')
const restartBtn = document.querySelector('#restartBtn')

let player = 'X'
let isPauseGame = false
let isGameStart = false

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

function buildBoard() {
    const { size, inARow } = modes[modeIndex]

    board.innerHTML = ''
    board.classList.toggle('big', size > 3)
    board.style.setProperty('--size', size)
    modeLabel.textContent = `${size} x ${size}`

    cells = Array.from({ length: size * size }, (_, index) => {
        const cell = document.createElement('div')
        cell.className = 'cell'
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
    if (cell.textContent == '' &&
        !isPauseGame
    ) {
        isGameStart = true
        updateCell(cell, index)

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
 
    isPauseGame = true

    computerTimer = setTimeout(() => {
        computerTimer = null
        let randomIndex
        do {
            randomIndex = Math.floor(Math.random() * inputCells.length)
        } while (
            inputCells[randomIndex] != ''
        )

        updateCell(cells[randomIndex], randomIndex, player)
        if (!checkWinner()) {
            changePlayer()
            isPauseGame = false
            return
        }
        player = (player == 'X') ? 'O' : 'X'
    }, 1000) 
}

function checkWinner() {
    for (const condition of winConditions) {

        if (condition.every(index => inputCells[index] == player)) {
            declareWinner(condition)
            return true
        }
    }

    if (inputCells.every(cell => cell != '')) {
        declareDraw()
        return true
    }
}

function declareWinner(winningIndices) {
    titleHeader.textContent = `${player} Win`
    isPauseGame = true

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
    if (!isGameStart) {
        player = selectedPlayer
        if (player == 'X') {
            xPlayerDisplay.classList.add('player-active')
            oPlayerDisplay.classList.remove('player-active')
        } else {
            xPlayerDisplay.classList.remove('player-active')
            oPlayerDisplay.classList.add('player-active')
        }
    }
}

function resetGame() {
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