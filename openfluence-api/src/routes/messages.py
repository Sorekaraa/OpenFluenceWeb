from flask import Blueprint, request, jsonify
from datetime import datetime
import time
import threading

messages_bp = Blueprint('messages', __name__)

# 模拟消息数据存储
messages_data = {
    1: [
        {
            'id': 1,
            'from': 'other',
            'text': '建议：针对当前视频流量表现，应优先优化开头内容，在前30秒加入更具吸引力的亮点，以降低用户流失率；同时继续加强标题和关键词优化，巩固搜索带来的流量优势。建议引导用户进行评论、分享，提升互动率，并通过短视频剪辑在其他平台进行分发，从而扩大曝光范围。最后，保持固定的更新频率（如每周2–3次），有助于延长整体热度周期并提升用户黏性。',
            'timestamp': '11:30:15',
            'status': 'delivered',
            'created_at': '2024-01-15T11:30:15Z'
        },
        {
            'id': 2,
            'from': 'me',
            'text': '帮我分析我的tiktok账号数据',
            'timestamp': '11:30:20',
            'status': 'delivered',
            'created_at': '2024-01-15T11:30:20Z'
        },
        {
            'id': 3,
            'from': 'other',
            'text': '在2025年9月1日至9月23日期间，视频总播放量达到85,240次，独立观众数56,870人，平均观看时长为4分32秒，完播率38.7%，共获得点赞12,450次、评论2,340条和分享1,560次。观看时长主要集中在1–3分钟区间（41%），多数用户在开头阶段流失，设备来源以移动端为主（72%）。流量渠道方面，推荐算法贡献42%，搜索流量占27%，说明标题与关键词设置较有效。播放量在发布后第2天达到峰值（约12,000次/天），热度维持周期为5–7天，近期因分享率提升而带来一定外部回流。总体来看，建议在前30秒强化亮点以提升留存，继续优化关键词和标签，加强用户互动，同时尝试通过短视频剪辑引流，并保持规律更新，以延长视频热度生命周期。',
            'timestamp': '11:30:25',
            'status': 'delivered',
            'created_at': '2024-01-15T11:30:25Z'
        }
    ],
    2: [
        {
            'id': 1,
            'from': 'other',
            'text': '这是丁嘉业的对话记录。',
            'timestamp': '10:15:30',
            'status': 'delivered',
            'created_at': '2024-01-15T10:15:30Z'
        }
    ],
    3: [
        {
            'id': 1,
            'from': 'me',
            'text': '你好，DINGJIAYE！',
            'timestamp': '09:45:10',
            'status': 'delivered',
            'created_at': '2024-01-15T09:45:10Z'
        },
        {
            'id': 2,
            'from': 'other',
            'text': '你好！有什么可以帮你的吗？',
            'timestamp': '09:45:15',
            'status': 'delivered',
            'created_at': '2024-01-15T09:45:15Z'
        }
    ]
}

@messages_bp.route('/messages/<int:account_id>', methods=['GET'])
def get_messages(account_id):
    """获取指定账号的消息列表"""
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 50))

    account_messages = messages_data.get(account_id, [])

    # 分页处理
    start_index = (page - 1) * limit
    end_index = start_index + limit
    paginated_messages = account_messages[start_index:end_index]

    return jsonify({
        'success': True,
        'data': paginated_messages,
        'pagination': {
            'page': page,
            'limit': limit,
            'total': len(account_messages),
            'has_more': end_index < len(account_messages)
        }
    })

@messages_bp.route('/messages/<int:account_id>', methods=['POST'])
def send_message(account_id):
    """发送消息"""
    data = request.get_json()

    if not data or not data.get('text'):
        return jsonify({
            'success': False,
            'message': '消息内容不能为空'
        }), 400

    # 确保账号消息列表存在
    if account_id not in messages_data:
        messages_data[account_id] = []

    # 生成新消息ID
    existing_ids = [msg['id'] for msg in messages_data[account_id]]
    new_id = max(existing_ids) + 1 if existing_ids else 1

    # 创建新消息
    now = datetime.now()
    new_message = {
        'id': new_id,
        'from': 'me',
        'text': data['text'],
        'timestamp': now.strftime('%H:%M:%S'),
        'status': 'sending',
        'created_at': now.isoformat() + 'Z'
    }

    messages_data[account_id].append(new_message)

    # 异步更新消息状态
    def update_message_status():
        time.sleep(1)  # 模拟发送延迟
        for msg in messages_data[account_id]:
            if msg['id'] == new_id:
                msg['status'] = 'delivered'
                break

        # 模拟自动回复
        time.sleep(1)
        reply_id = max([msg['id'] for msg in messages_data[account_id]]) + 1
        reply_time = datetime.now()
        reply_message = {
            'id': reply_id,
            'from': 'other',
            'text': '正在分析，请稍后。',
            'timestamp': reply_time.strftime('%H:%M:%S'),
            'status': 'delivered',
            'created_at': reply_time.isoformat() + 'Z'
        }
        messages_data[account_id].append(reply_message)

    # 启动后台线程处理消息状态更新
    threading.Thread(target=update_message_status, daemon=True).start()

    return jsonify({
        'success': True,
        'data': new_message,
        'message': '消息发送成功'
    }), 201

@messages_bp.route('/messages/<int:account_id>/<int:message_id>', methods=['DELETE'])
def delete_message(account_id, message_id):
    """删除消息"""
    if account_id not in messages_data:
        return jsonify({
            'success': False,
            'message': '账号不存在'
        }), 404

    account_messages = messages_data[account_id]
    message = next((msg for msg in account_messages if msg['id'] == message_id), None)

    if not message:
        return jsonify({
            'success': False,
            'message': '消息不存在'
        }), 404

    messages_data[account_id] = [msg for msg in account_messages if msg['id'] != message_id]

    return jsonify({
        'success': True,
        'message': '消息删除成功'
    })

@messages_bp.route('/messages/<int:account_id>/<int:message_id>/retry', methods=['POST'])
def retry_message(account_id, message_id):
    """重发消息"""
    if account_id not in messages_data:
        return jsonify({
            'success': False,
            'message': '账号不存在'
        }), 404

    account_messages = messages_data[account_id]
    message = next((msg for msg in account_messages if msg['id'] == message_id), None)

    if not message:
        return jsonify({
            'success': False,
            'message': '消息不存在'
        }), 404

    # 更新消息状态为发送中
    message['status'] = 'sending'
    message['timestamp'] = datetime.now().strftime('%H:%M:%S')

    # 异步更新状态
    def update_retry_status():
        time.sleep(1)
        message['status'] = 'delivered'

    threading.Thread(target=update_retry_status, daemon=True).start()

    return jsonify({
        'success': True,
        'data': message,
        'message': '消息重发成功'
    })

@messages_bp.route('/messages/<int:account_id>/latest', methods=['GET'])
def get_latest_messages(account_id):
    """获取最新消息（用于实时更新）"""
    since = request.args.get('since')  # ISO 时间戳

    if account_id not in messages_data:
        return jsonify({
            'success': True,
            'data': []
        })

    account_messages = messages_data[account_id]

    if since:
        # 过滤出指定时间之后的消息
        filtered_messages = [
            msg for msg in account_messages
            if msg['created_at'] > since
        ]
    else:
        # 返回最近10条消息
        filtered_messages = account_messages[-10:]

    return jsonify({
        'success': True,
        'data': filtered_messages
    })

