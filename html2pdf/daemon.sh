#!/bin/bash

# HTML to PDF Service Daemon Script (No PM2 required)

PORT=13111
SERVICE_NAME="html2pdf"
LOG_FILE="server.log"
PID_FILE="server.pid"

case "$1" in
    start)
        echo "🚀 Starting $SERVICE_NAME service..."
        
        # Check if service is already running
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p $PID > /dev/null 2>&1; then
                echo "✅ Service is already running (PID: $PID)"
                exit 0
            else
                echo "⚠️  PID file exists but process is not running. Cleaning up..."
                rm -f "$PID_FILE"
            fi
        fi
        
        # Check if port is occupied and clean up if necessary
        # Use netstat instead of lsof (more widely available)
        if netstat -tln 2>/dev/null | grep ":$PORT " >/dev/null 2>&1; then
            echo "⚠️  Port $PORT is occupied. Attempting to clean up..."
            
            # Find PID using netstat and ss
            OLD_PID=""
            if command -v ss >/dev/null 2>&1; then
                # Using ss (modern alternative to netstat)
                OLD_PID=$(ss -tlnp 2>/dev/null | grep ":$PORT " | awk '{print $7}' | cut -d= -f2 | cut -d, -f1 | head -1)
            else
                # Using netstat
                OLD_PID=$(netstat -tlnp 2>/dev/null | grep ":$PORT " | awk '{print $7}' | cut -d/ -f1 | head -1)
            fi
            
            if [ -n "$OLD_PID" ] && [ "$OLD_PID" != "-" ]; then
                echo "Found process $OLD_PID using port $PORT"
                
                # Check if it's our service
                if ps -p $OLD_PID >/dev/null 2>&1; then
                    PROCESS_INFO=$(ps -p $OLD_PID -o pid,command 2>/dev/null | grep "node")
                    if [ -n "$PROCESS_INFO" ]; then
                        echo "Stopping existing Node.js service..."
                        kill $OLD_PID
                        sleep 3
                        
                        # Check if it's still running
                        if netstat -tln 2>/dev/null | grep ":$PORT " >/dev/null 2>&1; then
                            echo "Force killing process..."
                            kill -9 $OLD_PID
                            sleep 2
                        fi
                    else
                        echo "Port is occupied by non-Node process. Please check manually."
                        echo "Process info:"
                        ps -p $OLD_PID -o pid,command
                        exit 1
                    fi
                fi
            else
                echo "⚠️  Could not determine PID for port $PORT"
                echo "💡 You may need to manually stop the service using:"
                echo "   pkill -f \"node server.js\""
                echo "   or check with: netstat -tlnp | grep :$PORT"
                exit 1
            fi
            
            # Final check
            if netstat -tln 2>/dev/null | grep ":$PORT " >/dev/null 2>&1; then
                echo "❌ Failed to free port $PORT. Please check manually."
                exit 1
            else
                echo "✅ Port $PORT is now free"
            fi
        fi
        
        # Start service in background
        nohup npm start > "$LOG_FILE" 2>&1 &
        SERVER_PID=$!
        
        # Save PID to file
        echo $SERVER_PID > "$PID_FILE"
        
        # Wait for service to start (with retry logic)
        echo "⏳ Waiting for service to start..."
        for i in {1..30}; do
            if netstat -tln 2>/dev/null | grep ":$PORT " >/dev/null 2>&1; then
                echo "✅ Service started successfully (PID: $SERVER_PID)"
                echo "📋 Logs: $LOG_FILE"
                echo "🔍 Monitor: tail -f $LOG_FILE"
                echo "🛑 Stop: ./daemon.sh stop"
                break
            fi
            
            # Check if process is still running
            if ! ps -p $SERVER_PID > /dev/null 2>&1; then
                echo "❌ Service process died unexpectedly"
                echo "📋 Check logs: tail -f $LOG_FILE"
                # Clean up PID file
                rm -f "$PID_FILE"
                exit 1
            fi
            
            sleep 2
            
            if [ $i -eq 30 ]; then
                echo "⚠️  Service is starting slowly, but process is running (PID: $SERVER_PID)"
                echo "📋 Check logs: tail -f $LOG_FILE"
                echo "🔍 Service might be ready soon..."
                echo "🛑 Stop: ./daemon.sh stop"
            fi
        done
        ;;
    
    stop)
        echo "🛑 Stopping $SERVICE_NAME service..."
        
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p $PID > /dev/null 2>&1; then
                echo "Stopping process $PID..."
                kill $PID
                
                # Wait for process to stop
                for i in {1..10}; do
                    if ! ps -p $PID > /dev/null 2>&1; then
                        break
                    fi
                    sleep 1
                done
                
                # Force kill if still running
                if ps -p $PID > /dev/null 2>&1; then
                    echo "Force killing process $PID..."
                    kill -9 $PID
                    sleep 2
                fi
                
                echo "✅ Service stopped"
            else
                echo "⚠️  PID file exists but process is not running"
            fi
            
            # Remove PID file
            rm -f "$PID_FILE"
        else
            echo "ℹ️  No PID file found. Trying to stop by port..."
            
            # Stop by port
            PID=$(lsof -ti:$PORT 2>/dev/null)
            if [ -n "$PID" ]; then
                echo "Stopping process $PID (found by port)..."
                kill $PID
                sleep 3
                echo "✅ Service stopped"
            else
                echo "✅ No service running on port $PORT"
            fi
        fi
        ;;
    
    restart)
        echo "🔄 Restarting $SERVICE_NAME service..."
        $0 stop
        sleep 2
        $0 start
        ;;
    
    status)
        echo "📊 $SERVICE_NAME service status:"
        
        # Check by PID file first
        if [ -f "$PID_FILE" ]; then
            PID=$(cat "$PID_FILE")
            if ps -p $PID > /dev/null 2>&1; then
                echo "✅ Service is running (PID: $PID)"
                # Check port using netstat
                PORT_COUNT=$(netstat -tln 2>/dev/null | grep ":$PORT " | wc -l)
                echo "Port $PORT: $PORT_COUNT processes listening"
            else
                echo "❌ PID file exists but process is not running"
                echo "💡 Run './daemon.sh stop' to clean up"
            fi
        else
            # Check by port using alternative methods
            PORT_PID=""
            if command -v ss >/dev/null 2>&1; then
                PORT_PID=$(ss -tlnp 2>/dev/null | grep ":$PORT " | awk '{print $7}' | cut -d= -f2 | cut -d, -f1 | head -1)
            else
                PORT_PID=$(netstat -tlnp 2>/dev/null | grep ":$PORT " | awk '{print $7}' | cut -d/ -f1 | head -1)
            fi
            
            if [ -n "$PORT_PID" ] && [ "$PORT_PID" != "-" ]; then
                echo "⚠️  Service running on port $PORT (PID: $PORT_PID) but no PID file"
                echo "💡 Run './daemon.sh stop' to stop it"
            else
                echo "❌ Service is not running"
            fi
        fi
        
        # Show recent logs
        echo ""
        echo "📋 Recent logs:"
        tail -10 "$LOG_FILE" 2>/dev/null || echo "No log file found"
        ;;
    
    logs)
        echo "📋 Showing logs for $SERVICE_NAME:"
        if [ -f "$LOG_FILE" ]; then
            tail -f "$LOG_FILE"
        else
            echo "No log file found"
        fi
        ;;
    
    *)
        echo "Usage: $0 {start|stop|restart|status|logs}"
        echo ""
        echo "Commands:"
        echo "  start   - Start the service in background"
        echo "  stop    - Stop the service"
        echo "  restart - Restart the service"
        echo "  status  - Show service status and recent logs"
        echo "  logs    - Show real-time logs"
        echo ""
        echo "Examples:"
        echo "  ./daemon.sh start    # Start service"
        echo "  ./daemon.sh status   # Check status"
        echo "  ./daemon.sh logs     # View logs"
        echo "  ./daemon.sh stop     # Stop service"
        exit 1
        ;;
esac