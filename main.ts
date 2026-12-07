let running = false
let sosMode = false
let lastLineTime = 0

// 速度設定（ここで滑らかさとカーブの曲がりやすさを調整）
let baseSpeed = 45    // 直進時のスピード
let innerSpeed = 20   // カーブ内側のタイヤのスピード（小さくすると急カーブ対応、大きくするとより滑らか）

// Aボタンでスタート
input.onButtonPressed(Button.A, function () {
    running = true
    sosMode = false
    lastLineTime = input.runningTime()
    basic.clearScreen()
})

// Bボタンでストップ・SOS解除
input.onButtonPressed(Button.B, function () {
    running = false
    sosMode = false
    Tinybit.CarCtrl(Tinybit.CarState.Car_Stop)
    basic.clearScreen()
})

// SOS信号を1回鳴らして光らせる関数（・・・ －－－ ・・・）
function playSOS() {
    for (let i = 0; i < 3; i++) {
        basic.showIcon(IconNames.SmallDiamond)
        music.playTone(880, 150)
        basic.clearScreen()
        basic.pause(150)
    }
    basic.pause(200)
    for (let i = 0; i < 3; i++) {
        basic.showIcon(IconNames.Square)
        music.playTone(880, 450)
        basic.clearScreen()
        basic.pause(150)
    }
    basic.pause(200)
    for (let i = 0; i < 3; i++) {
        basic.showIcon(IconNames.SmallDiamond)
        music.playTone(880, 150)
        basic.clearScreen()
        basic.pause(150)
    }
    basic.pause(600)
}

basic.forever(function () {
    if (sosMode) {
        playSOS()
    } else if (running) {
        let leftWhite = Tinybit.Line_Sensor(Tinybit.enPos.LeftState, Tinybit.enLineState.White)
        let rightWhite = Tinybit.Line_Sensor(Tinybit.enPos.RightState, Tinybit.enLineState.White)
        let leftBlack = Tinybit.Line_Sensor(Tinybit.enPos.LeftState, Tinybit.enLineState.Black)
        let rightBlack = Tinybit.Line_Sensor(Tinybit.enPos.RightState, Tinybit.enLineState.Black)

        if (leftWhite && rightWhite) {
            // 2.5秒以上ずっと両方白ならコースアウト判定
            if (input.runningTime() - lastLineTime > 2500) {
                running = false
                sosMode = true
                Tinybit.CarCtrl(Tinybit.CarState.Car_Stop)
            } else {
                // 左右同じ速度で滑らかに直進
                Tinybit.CarCtrlSpeed2(Tinybit.CarState.Car_Run, baseSpeed, baseSpeed)
            }
        } else if (leftBlack && rightWhite) {
            // 左が黒を踏んだ：左タイヤだけ少し減速して、前に進みながら滑らかに左へ曲がる
            lastLineTime = input.runningTime()
            Tinybit.CarCtrlSpeed2(Tinybit.CarState.Car_Run, innerSpeed, baseSpeed)
        } else if (leftWhite && rightBlack) {
            // 右が黒を踏んだ：右タイヤだけ少し減速して、前に進みながら滑らかに右へ曲がる
            lastLineTime = input.runningTime()
            Tinybit.CarCtrlSpeed2(Tinybit.CarState.Car_Run, baseSpeed, innerSpeed)
        } else {
            // 両方黒（ゴール線など）なら停止
            running = false
            Tinybit.CarCtrl(Tinybit.CarState.Car_Stop)
        }
    }
})