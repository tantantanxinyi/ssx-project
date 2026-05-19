export class Client {
  address;
  //autoReconnect;
  websocket;
  //timer;
  onOpen;
  onClose;
  onError;

  constructor(address, onOpen, onClose, onMessage, onError) {
    this.address = address;
    this.onOpen = onOpen;
    this.onClose = onClose;
    this.onMessage = onMessage;
    this.onError = onError;
    //this.autoReconnect = true; //默认自动重连
    return this;
  }

  init() {
    const _this = this;
    if (!window.WebSocket) {
      _this.websocket = undefined;
      console.log("当前环境不支持websocket");
      return _this;
    }

    //clearTimeout(_this.timer);
    const _websocket = new window.WebSocket(_this.address);
    _websocket.onerror = function (e) {
      if (typeof _this.onError === "function") {
        _this.onError(e);
      }
      //clearTimeout(_this.timer);
    };

    _websocket.onopen = function () {
      _this.isOpen = true;
      if (_this.onOpen) {
        _this.onOpen(_this);
      }
    };

    _websocket.onclose = function () {
      _this.isOpen = false;
      if (_this.onClose) {
        _this.onClose();
      }
    };

    _websocket.onmessage = function (res) {
      const data = JSON.parse(res.data);
      if (_this.onMessage) {
        _this.onMessage(data);
      }
    };

    _this.websocket = _websocket;
    return _this;
  }

  close() {
    //this.autoReconnect = false;
    this.websocket && this.websocket.close();
  }

  send(msg) {
    if (!this.websocket) {
      return;
    }
    this.websocket.send(msg);
  }
}
