'use client'
import { collectRoutesUsingEdgeRuntime } from "next/dist/build/utils";
import { flightRouterStateSchema } from "next/dist/server/app-render/types";
import { setReactDebugChannelForHtmlRequest } from "next/dist/server/dev/debug-channel";
import { Component, useEffect, useState } from "react"
import { json } from "stream/consumers";


//const hostname = "fornax"
const hostname = "172.16.7.127"
const port = 8080;

const BOARDPIECES = "boardpieces";
const BOARDCOLORS = "boardcolors";


export default function Page() {
  //const[playerInfo, setPlayerInfo] = useState(new Map());
  //const[boardColors, setboardColors] = useState(new Map())
  //const[boardPieces, setboardPieces] = useState (new Map())
  //const[boardYellows, setboardYellows] = useState (new Map())
  const[renderme, setrenderme] = useState(0);
  const[megaState, setMegaState] = useState(new Map());

function  getBoard() {

    console.log("Running getboard");
      const tmpMap = new Map();  // playermap
      const piecemap = new Map(); // pieces
      const colormap = new Map(); // colors of pieces

    fetch(`http://${hostname}:${port}/playerinfo`).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }).then(data => {
      console.log(`playerinfo! ${data}`)
      for (const [key, val] of Object.entries(data)) {
        console.log(`playerinfo! ss ${key} ${val}`)
        if ("currentplayer" == key) {
          tmpMap.set("color", `${val}`);
        }
        if ("check" == key) {
          tmpMap.set("check", `${val}`);
        }
        if ("checkmate" == key) {
          tmpMap.set("checkmate", `${val}`);
        }
      }
    });

    fetch(`http://${hostname}:${port}/boardpieces`).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    })
    .then(data=> {
      for (const [piece, glyph] of Object.entries(data)) {
        piecemap.set(piece, glyph);
      }
      fetch(`http://${hostname}:${port}/boardcolors`).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
      }).then(data=> {
          //console.log(data);
          for (const [piece, color] of Object.entries(data)) {
              colormap.set(piece, color);
          }
          const current_map = megaState as Map<string, Map<string, string>>;
          current_map.set(PLAYERINFO, tmpMap);
          current_map.set(BOARDPIECES, piecemap);
          current_map.set(BOARDCOLORS, colormap);
          setMegaState(current_map);
          console.log("Done here mega set.");
          setrenderme(renderme == 0? 1 : 0);
      }
    )
  })
  console.log("Done early?");
} // getboard

  useEffect(() => { getBoard() }, []);

function  getNew() {
    console.log("Running getNew");
    fetch(`http://${hostname}:${port}/new`).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }).then( data => {
       setMegaState(new Map());
       console.log("New State set.");
       getBoard();
    }
    );
}

const YELLOWS = "yellows";
const PLAYERINFO = "playerinfo";

  interface DoroProps {
    x: number,
    y: number
  }
  
  function OnPieceCallBack(key: string) {
    const putdata = {'key': key};
    const yellows = new Map();
    fetch(`http://${hostname}:${port}/move`, {
        method: "POST",
        headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify(putdata)
    }).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }) .then(data=> {
      for (const [location, color] of Object.entries(data)) {
        console.log("Click callback data:" + location + " : " + color);
        yellows.set(location, color);
      }
      const current_map = megaState as Map<string, Map<string, string>>;
      current_map.set(YELLOWS, yellows);
      setMegaState(current_map);
      if (yellows.has("Promote")) {
          enableDialog(true);
      }
      console.log("Done  OnPiece, calling getBoard()...");
      getBoard();
    });
  }

  function GetAllForSide() {
    fetch(`http://${hostname}:${port}/allyellow`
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
        const current_map = megaState as Map<string, Map<string, string>>;
        current_map.set(YELLOWS, yellows);
        setMegaState(current_map);
        getBoard();
      }
    )
  }
  
  function sendPromo(selection: string) {
    console.log(selection);
    const putdata = {'key': selection};
    fetch(`http://${hostname}:${port}/promote`, {
        method: "POST",
        headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify(putdata)
    }).then( response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json();
    }) .then(data=> {
       console.log("Promotion selected.");
       console.log(data);
       getBoard(); // must update!
    });
    enableDialog(false);
  }
  
  function Promoto() {
    
    const queen = String.fromCharCode(0x77);
    const rook = String.fromCharCode(0x74);
    const bishop = String.fromCharCode(0x76);
    const knight = String.fromCharCode(0x6d);
    const current_map = megaState;
    let color="Pink";
    if (current_map.has(YELLOWS)) {
      color = current_map.get(YELLOWS).get("Promote") || color;
    }
    console.log("COLOR!!!!!!!!!! " + color + " And ");
    const classinfo = `cf sbZ glow-box ${color}`;

    return(
      <div>
        <div>
              <h1>Select Promotion</h1>        
        </div>
        <div>
          <span className="paddy">
            <button className={classinfo} onClick={()=>sendPromo("queen")}>
              {queen}
            </button>
            </span>
            <span className="paddy">
            <button className={classinfo} onClick={()=>sendPromo("rook")}>
              {rook}
            </button>
            </span>
            <span className="paddy">
            <button className={classinfo} onClick={()=>sendPromo("bishop")}>
              {bishop}
            </button>
            </span>
            <span className="paddy">
            <button className={classinfo} onClick={()=>sendPromo("knight")}>
              {knight}
            </button>
          </span>
        </div>
      </div>
    )
  }

  function Doro({x, y}: DoroProps ) {
    const ny = 7 - y
    const key = `${ny}:${x}`;
    let bmg = (x + y) % 2 == 0? "Light" : "Dark";
    if  (megaState.has(YELLOWS) && megaState.get(YELLOWS).has(key)) { 
      const vvv = megaState.get(YELLOWS).get(key);
      if (vvv != null) {
        bmg = vvv;
      }
    }
    const bg = "board" + bmg + "Square" + " center cf";
    let glyph = "";
    let color = "";
    if (megaState.has(BOARDPIECES) && megaState.has(BOARDCOLORS)) {
      glyph = megaState.get(BOARDPIECES).get(key) || glyph;
      color = megaState.get(BOARDCOLORS).get(key) || color;
    }
    const farkey = String.fromCharCode(parseInt(glyph));
    const bclass = 'cf sb8 ' + color;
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
    //setboardYellows(new Map());
    //window.location.reload();
    setrenderme(renderme == 0? 1 : 0);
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
  
  
  function getColorAndMessage() {
    const current_map = megaState as Map<string, Map<string, string>>;
    let color = "Pink";
    let cmesg = false;
    let ctxt = "";
    if (current_map.has(PLAYERINFO)) {
        const playerInfoMap = current_map.get(PLAYERINFO) as Map<string, string>
        if (playerInfoMap.has('color')) {
          color = playerInfoMap.get('color') || color;
        }
        if (playerInfoMap.has("checkmate")) {
          ctxt = "Checkmate " + color + " !";
          cmesg = true;
        }
        if (playerInfoMap.has("check")) {
          ctxt = "Check " + color + " !";
          cmesg = true;
        }
    }
    let msg = color == "white" ? "White Player's Turn" : "Black Player's Turn";
    if (cmesg) {
      msg = ctxt;
    }
    return [color, msg]
  }
  
  console.log(`Global Render`);

  function playerText () { 
    const [color, msg] = getColorAndMessage();
    const tableStyle =  "Table" + color + "Style center sz50"
     return (
      <div className={tableStyle}>{msg}</div>
     )
  }
  
  function ShowButton() {
    return (
      <button type="button" onClick={ () => enableDialog(true)}>SHOW</button>
    )
  }

  function HideButton() {
    return (
      <button type="button" onClick={ () => enableDialog(false)}>SHOW</button>
    )
  }
  
  
  function enableDialog(doit:boolean) {
    //const localColors = new Map(boardColors);
    //const localColors = new Map();
    const dmod = document.getElementById("mydialog") as HTMLDialogElement;
    /*
    for (const key in localColors.keys) {
        const value = localColors.get(key);
        if (value == "Promotion") {
          if (!(dmod == null )) {
            dmod.showModal();
          }
        } else {
          dmod.close();
        }
    }
    */
     if (doit) {
      dmod.showModal();
     } else {
      dmod.close();
     }
  }
  
  function dialog() {
    return (
      <dialog id="mydialog" className="mydog">
        {Promoto()}
      </dialog>
    );
  }
  
  return (
    <div>
      <table>
      <tbody>
        <tr><td>
          <div >
              { playerText() }
          </div>
          <div>
            { dialog()}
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
          {ShowButton()} {HideButton()}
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
