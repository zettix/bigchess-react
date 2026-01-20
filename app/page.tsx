'use client'
import { collectRoutesUsingEdgeRuntime } from "next/dist/build/utils";
import { Component, useEffect, useState } from "react"
import { json } from "stream/consumers";


function  getNew() {
    console.log("Running getNew");
    fetch('http://localhost:8080/new').then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    });
}



export default function Page() {
  const[playerTurn, setPlayerTurn] = useState("White");
  const[boardColors, setboardColors] = useState(new Map())
  const[boardPieces, setboardPieces] = useState (new Map())
  const[boardYellows, setboardYellows] = useState (new Map())

function  getBoard() {
    console.log("Running getboard");
      const piecemap = new Map();

    fetch('http://localhost:8080/playerturn').then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }).then(data => {
      console.log(`playerturn! ${data}`)
      for (const [key, val] of Object.entries(data)) {
        console.log(`playerturn! ss ${key} ${val}`)
        if ("currentplayer" == key) {
          setPlayerTurn(`${val}`);
        }
      }
    });

    fetch('http://localhost:8080/boardpieces').then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    })
    .then(data=> {
      //console.log(data);
      for (const [piece, glyph] of Object.entries(data)) {
        piecemap.set(piece, glyph);
      }
      //for (const [k, v] of piecemap) {
      //   console.log(`piecemap[${k} = ${v}]}`);
      // }
      setboardPieces(piecemap);
      const colormap = new Map();
      fetch('http://localhost:8080/boardcolors').then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
      }).then(data=> {
          //console.log(data);
          for (const [piece, color] of Object.entries(data)) {
              colormap.set(piece, color);
          }
          //for (const [k, v] of colormap) {
          //  console.log(`Colormap[${k} = ${v}]}`);
          //}
          setboardColors(colormap);
          console.log("Done here?");
      }
    )
  })
  console.log("Done early?");
}

  useEffect(() => { getBoard() }, []);

  interface DoroProps {
    x: number,
    y: number
  }
  
  function OnPieceCallBack(key: string) {
    const putdata = {'key': key};
    const yellows = new Map();
    fetch('http://localhost:8080/move', {
        method: "POST",
        headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify(putdata)
    }).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }) .then(data=> {
      console.log(data);
      for (const [location, color] of Object.entries(data)) {
        yellows.set(location, color);
      }
      setboardYellows(yellows);
      getBoard();
    });
  }
  

  function GetAllForSide() {
    fetch('http://localhost:8080/allyellow'
    ).then( response => {
        if (!response.ok) {
          throw new Error(`Http Error! status: ${response.status}`)
        }
        return response.json(); 
    }).then( data => {
        const yellows = new Map();
        for (const [location, color] of Object.entries(data)) {
          yellows.set(location, color); 
        }
        setboardYellows(yellows);
        getBoard();
      }
    )
  }

  function Doro({x, y}: DoroProps ) {
    const ny = 7 - y
    const key = `${ny}:${x}`;
    let bmg = (x + y) % 2 == 0? "Light" : "Dark";
    if  (boardYellows.has(key)) {
      bmg = boardYellows.get(key);
    }

    const bg = "board" + bmg + "Square" + " center cf";
    const skey = `s${key}`;
    //const boardWidth = 8;
    const farkey = String.fromCharCode(boardPieces.has(key)?  boardPieces.get(key) : '');
    const bclass = boardColors.has(key)? 'cf sb8 ' + boardColors.get(key) : 'cf sb8';
    return  (
      <td key={key} className={bg} onClick={() => OnPieceCallBack(key)}><span  className={bclass}>
       {farkey}</span></td>
    );
  }
  
  function RankLabel({idy}:IdyProps) {
    const rank = 8 - idy ;
    return <td className="white label center sz20">{rank}</td>
  }

  interface IdyProps {
    idy: number,
  }
  
  function Setrow({idy} : IdyProps) {
    const arr = Array.from({length: 8}, (_, idx:number) => idx);
    return (
      arr.map((idx) => (
          <Doro key={idx} y={idy} x={idx} />
      )));
    }

    function SetLabel() {
      const charmap = [ "",
        "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
        "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V",
        "W", "X", "Y", "Z" ];
      const arr = Array.from({length: 8 + 1}, (_, idx) => idx);
      return (
        arr.map((i) => (
        <td key={i}><div className="center label sz20 white">{charmap[i]}</div></td>
      )))
    };

  function Setboard() {
    try {
      const arr = Array.from({length: 8}, (_, idx) => idx);
      return (
       arr.map((i) => (
         <tr key={i}><RankLabel idy={i}/><Setrow idy={i} /></tr>
      )
    ))
    } catch (error ) {
      console.log(`Big fat error!! ${error}`);
      const arr = Array.from({length: 8}, (_, idx) => idx);
      return (
       arr.map((i) => (
         <td key={i}><Setrow idy={i}/></td>
       )
      )
    )
    }
  }
  
  function NetNewGame() {

    //alert("New Game!");
    getNew();
    getBoard();
    setboardYellows(new Map());
  }

  function NewGame() {
    return(
    <button type="button" className="bigbutton szB" onClick={NetNewGame}>New Game</button>
    )
  }
  
  function GetAllForSideButton() {
    return (
      <button type="button" className="bigbutton szB" onClick={GetAllForSide}>Get All</button>
    )
  }
  
  const tableStyle = "Table" + playerTurn + "Style center szB"
  const playerText = (playerTurn == "white") ? "White Player's Turn" : "Black Player's Turn";
  console.log(`Table style: ${tableStyle}`)
  
  return (
    <div>
      <table>
      <tbody>
        <tr><td>
          <div className={tableStyle}>
            <h1>
              { playerText }
            </h1>
          </div>
        </td></tr>
        <tr><td>          
        <table>
          <tbody>
            { Setboard() }
            <tr>
              { SetLabel() }
            </tr>
          </tbody>
        </table>
        </td></tr>
        <tr><td>          
          <div className="center">
             <span>{ NewGame() }</span>
              <span>{GetAllForSideButton()}</span>
          </div>
        </td></tr>
      </tbody>
      </table>
    </div>
  );
}
