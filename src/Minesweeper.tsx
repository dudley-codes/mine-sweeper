import { useState, useEffect, useMemo } from 'react';
import classNames from 'classnames';
import styles from './Minesweeper.module.scss';

type MineMap = {
    hasMine: boolean;
}

enum Difficulty {
    Easy = 'EASY',
    Hard = 'HARD'
}

type SquareType = {
    square: MineMap[]
    yAxis: number;
    setScore: any;
    score: number;
    flaggedMines: number;
    setFlaggedMines: any;
    may: any;
}

const RED_FLAG = '🚩'


const useSetDifficulty = (difficulty) => {
    let xTotal = 0;
    let yTotal = 0;
    let totalMines = 0;
    switch (difficulty) {
        case Difficulty.Easy:

            xTotal = 16,
                yTotal = 11,
                totalMines = 50
            break;
        case Difficulty.Hard:

            xTotal = 31
            yTotal = 17
            totalMines = 100
            break;

    }
    console.log({
        difficulty,
        xTotal,
        yTotal,
        totalMines
    })
    return {
        xTotal,
        yTotal,
        totalMines
    }
}

const setMap = (difficulty) => {
    const { xTotal, yTotal, totalMines } = useSetDifficulty(difficulty)
    const populateMap = (hasMine = false) => {
        return {
            hasMine: hasMine,
        }
    }




    const map: MineMap[][] = Array(yTotal).fill(populateMap()).map(() => Array(xTotal).fill(populateMap()));

    const generateRandomCoordinates = () => {
        const x = Math.floor(Math.random() * xTotal)
        const y = Math.floor(Math.random() * yTotal)

        return {
            x, y
        }
    }

    const setMines = (mines = totalMines) => {
        let numMines = 0;
        for (let i = 0; numMines < mines; i++) {
            const { x, y } = generateRandomCoordinates()
            if (!map[y][x].hasMine) {
                numMines++
                if (y !== yTotal - 1 && x !== xTotal - 1) {
                    map[y][x] = { hasMine: true }
                }
            }
        }
    }
    setMines()
    

    return map;
}

const getTouchingSquares = (x: number, y: number, map) => {
    let total = 0;
    let startX = x - 1;
    let startY = y - 1;

    for (let i = startX; i < startX + 3; i++) {
        for (let j = startY; j < startY + 3; j++) {
            if (i !== -1 && j !== -1) {
                if (map[i][j].hasMine) {
                    total++
                }
            }
        }
    }
    return total.toString();
}

const SquareSquared = ({ yAxis, score, setScore, flaggedMines, setFlaggedMines, map, xTotal, yTotal, xAxis }) => {
    const [clicked, setClicked] = useState(false);
    const [hasMine, setHasMine] = useState(false)
    const [flagged, setFlagged] = useState(false)

    const [mineTouchingTotal, setMineTouchingTotal] = useState<string>()


    useEffect(() => {
        if (flagged) {
            setMineTouchingTotal(RED_FLAG)
        }
        if (!flagged && mineTouchingTotal === RED_FLAG) {
            setMineTouchingTotal(undefined)
        }
    }, [flagged])

    useEffect(() => {
        console.log('hasMine', hasMine, 'flagged', flagged)
        if (hasMine && flagged) {
            setFlaggedMines(flaggedMines + 1)
        }
        if (hasMine && !flagged) {
            setFlaggedMines(flaggedMines - 1)
        }
    }, [hasMine, flagged])

    const handleSquareClick = (e: any, xAxis: number, yAxis: number) => {
        document.querySelector(`#square-${xAxis}-${yAxis}`);
        const touchingMinesTotal = getTouchingSquares(yAxis, xAxis, map);

        const clickedHasMine = map[yAxis][xAxis].hasMine;
        const shiftClicked = e.shiftKey;

        setHasMine(clickedHasMine)

        if (shiftClicked) {

            setFlagged(!flagged)
        }

        if (!shiftClicked && clickedHasMine) {
            setMineTouchingTotal('💥')
            setScore(score - 1)
        }
        if (!shiftClicked && !clickedHasMine) {
            setClicked(true)
            setMineTouchingTotal(touchingMinesTotal)
        }


    }

    const classes = classNames(
        styles.box,
        (clicked ? styles.revealed : styles.hidden),
    )

    if (yAxis === yTotal - 1 || xAxis === xTotal - 1) {
        return null
    }

    return (
        <div id={`square-${xAxis}-${yAxis}`} onClick={(e) => handleSquareClick(e, xAxis, yAxis)}
            className={classes}>
            {mineTouchingTotal}</div>
    )

}

const Square = ({ square, yAxis, score, setScore, flaggedMines, setFlaggedMines, map, xTotal, yTotal }: SquareType) => {


    return (
        <div className={styles.map}>
            {
                square.map((sq, xAxis) => {
                    return (
                        <SquareSquared
                        xAxis={xAxis}
                        yAxis={yAxis}
                        score={score}
                        setScore={setScore}
                        flaggedMines={flaggedMines}
                        setFlaggedMines={setFlaggedMines}
                        map={map}
                        xTotal={xTotal}
                        yTotal={yTotal} 
                        />
                    )
                  
                })
            }
        </div>
    )
}

const ScoreBoard = ({ score }) => {
    return (
        <div className={styles.scoreBoard}>
            Score: {score}
        </div>
    )
}


const Minesweeper = () => {
    const [difficulty, setDifficulty] = useState(Difficulty.Easy)
    const { xTotal, yTotal, totalMines } = useSetDifficulty(difficulty)
    const [score, setScore] = useState(totalMines);
    const [flaggedMines, setFlaggedMines] = useState(0);



    const handleDifficultyChange = (e) => {
        e.preventDefault();

        setDifficulty(e.target.value)
    }

    const SetDifficulty = () => {
        return (
            <div className={styles.difficulty}>
                <div>
                    Set Difficulty
                </div>
                <select onChange={handleDifficultyChange}>
                    <option value={Difficulty.Easy}>Easy</option>
                    <option value={Difficulty.Hard}>Hard</option>
                </select>
            </div>
        )
    }

    const map = useMemo(() => setMap(difficulty), [difficulty])

    useEffect(() => {
        window.location.reload()
    }, [difficulty])

    useEffect(() => {
        const explodedMines = totalMines - score;
        const discoveredMines = flaggedMines + explodedMines
        if (totalMines - discoveredMines === 0) {
            window.alert('GAME OVER')
        }
    }, [score, flaggedMines])


    return (
        <div>
            <div className={styles.header}>

                <ScoreBoard score={score} />
                <SetDifficulty />
            </div>
            {
                map.map((square, yAxis) => {
                    return (
                        <Square square={square}
                            yAxis={yAxis}
                            score={score}
                            setScore={setScore}
                            flaggedMines={flaggedMines}
                            setFlaggedMines={setFlaggedMines}
                            map={map}
                            xTotal={xTotal}
                            yTotal={yTotal}
                        />
                    )
                }
                )
            }
        </div>
    )
}

export default Minesweeper;