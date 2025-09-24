from flask import Blueprint, request, jsonify
from datetime import datetime

activities_bp = Blueprint('activities', __name__)

# 模拟活动数据存储
activities_data = [
    {
        'id': 1,
        'name': '自动发笔记',
        'timestamp': '11:45:57',
        'type': 'auto_post',
        'description': '成功发布到 TikTok',
        'account_id': 1,
        'status': 'success',
        'created_at': '2024-01-15T11:45:57Z'
    },
    {
        'id': 2,
        'name': '消息发送',
        'timestamp': '11:44:32',
        'type': 'message',
        'description': '发送给 slz',
        'account_id': 1,
        'status': 'success',
        'created_at': '2024-01-15T11:44:32Z'
    },
    {
        'id': 3,
        'name': '账号同步',
        'timestamp': '11:43:15',
        'type': 'sync',
        'description': '同步 Instagram 数据',
        'account_id': 3,
        'status': 'success',
        'created_at': '2024-01-15T11:43:15Z'
    },
    {
        'id': 4,
        'name': '异常提醒',
        'timestamp': '11:42:00',
        'type': 'error',
        'description': '小红书账号登录失败',
        'account_id': 5,
        'status': 'error',
        'created_at': '2024-01-15T11:42:00Z'
    }
]

@activities_bp.route('/activities', methods=['GET'])
def get_activities():
    """获取活动列表"""
    page = int(request.args.get('page', 1))
    limit = int(request.args.get('limit', 20))
    activity_type = request.args.get('type')
    search = request.args.get('search', '').lower()
    date_range = request.args.get('date_range', 'all')
    account_id = request.args.get('account_id')
    
    filtered_activities = activities_data
    
    # 类型筛选
    if activity_type and activity_type != 'all':
        filtered_activities = [act for act in filtered_activities if act['type'] == activity_type]
    
    # 搜索筛选
    if search:
        filtered_activities = [
            act for act in filtered_activities 
            if search in act['name'].lower() or search in act['description'].lower()
        ]
    
    # 账号筛选
    if account_id:
        filtered_activities = [act for act in filtered_activities if act['account_id'] == int(account_id)]
    
    # 日期筛选（简化版本）
    if date_range == 'today':
        today = datetime.now().date()
        filtered_activities = [
            act for act in filtered_activities 
            if datetime.fromisoformat(act['created_at'].replace('Z', '')).date() == today
        ]
    
    # 按时间倒序排列
    filtered_activities.sort(key=lambda x: x['created_at'], reverse=True)
    
    # 分页处理
    start_index = (page - 1) * limit
    end_index = start_index + limit
    paginated_activities = filtered_activities[start_index:end_index]
    
    return jsonify({
        'success': True,
        'data': paginated_activities,
        'pagination': {
            'page': page,
            'limit': limit,
            'total': len(filtered_activities),
            'has_more': end_index < len(filtered_activities)
        }
    })

@activities_bp.route('/activities/<int:activity_id>', methods=['GET'])
def get_activity(activity_id):
    """获取单个活动详情"""
    activity = next((act for act in activities_data if act['id'] == activity_id), None)
    
    if not activity:
        return jsonify({
            'success': False,
            'message': '活动不存在'
        }), 404
    
    return jsonify({
        'success': True,
        'data': activity
    })

@activities_bp.route('/activities', methods=['POST'])
def create_activity():
    """创建新活动记录"""
    data = request.get_json()
    
    required_fields = ['name', 'type']
    for field in required_fields:
        if not data or not data.get(field):
            return jsonify({
                'success': False,
                'message': f'{field} 不能为空'
            }), 400
    
    # 生成新活动ID
    new_id = max([act['id'] for act in activities_data]) + 1 if activities_data else 1
    
    now = datetime.now()
    new_activity = {
        'id': new_id,
        'name': data['name'],
        'timestamp': now.strftime('%H:%M:%S'),
        'type': data['type'],
        'description': data.get('description', ''),
        'account_id': data.get('account_id'),
        'status': data.get('status', 'success'),
        'created_at': now.isoformat() + 'Z'
    }
    
    activities_data.insert(0, new_activity)  # 插入到开头，保持时间倒序
    
    return jsonify({
        'success': True,
        'data': new_activity,
        'message': '活动记录创建成功'
    }), 201

@activities_bp.route('/activities/<int:activity_id>', methods=['DELETE'])
def delete_activity(activity_id):
    """删除活动记录"""
    global activities_data
    activity = next((act for act in activities_data if act['id'] == activity_id), None)
    
    if not activity:
        return jsonify({
            'success': False,
            'message': '活动不存在'
        }), 404
    
    activities_data = [act for act in activities_data if act['id'] != activity_id]
    
    return jsonify({
        'success': True,
        'message': '活动记录删除成功'
    })

@activities_bp.route('/activities/types', methods=['GET'])
def get_activity_types():
    """获取所有活动类型"""
    types = list(set([act['type'] for act in activities_data]))
    
    type_names = {
        'auto_post': '自动发笔记',
        'message': '消息发送',
        'sync': '账号同步',
        'error': '异常提醒',
        'login': '账号登录',
        'logout': '账号登出'
    }
    
    type_list = [
        {
            'value': type_val,
            'label': type_names.get(type_val, type_val)
        }
        for type_val in types
    ]
    
    return jsonify({
        'success': True,
        'data': type_list
    })

@activities_bp.route('/activities/stats', methods=['GET'])
def get_activity_stats():
    """获取活动统计信息"""
    total_activities = len(activities_data)
    
    # 按类型统计
    type_stats = {}
    for activity in activities_data:
        activity_type = activity['type']
        type_stats[activity_type] = type_stats.get(activity_type, 0) + 1
    
    # 按状态统计
    status_stats = {}
    for activity in activities_data:
        status = activity['status']
        status_stats[status] = status_stats.get(status, 0) + 1
    
    # 今日活动数量
    today = datetime.now().date()
    today_activities = [
        act for act in activities_data 
        if datetime.fromisoformat(act['created_at'].replace('Z', '')).date() == today
    ]
    
    return jsonify({
        'success': True,
        'data': {
            'total': total_activities,
            'today': len(today_activities),
            'by_type': type_stats,
            'by_status': status_stats
        }
    })

