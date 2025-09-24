from flask import Blueprint, request, jsonify
from datetime import datetime
import uuid

accounts_bp = Blueprint('accounts', __name__)

# 模拟数据存储
accounts_data = [
    {
        'id': 1,
        'platform': 'TikTok',
        'nickname': 'duoduo',
        'status': 'online',
        'created_at': '2024-01-01T10:00:00Z',
        'last_active': '2024-01-15T15:30:00Z'
    },
    {
        'id': 2,
        'platform': 'Lemon8',
        'nickname': '丁嘉业',
        'status': 'online',
        'created_at': '2024-01-02T11:00:00Z',
        'last_active': '2024-01-15T14:20:00Z'
    },
    {
        'id': 3,
        'platform': 'Instagram',
        'nickname': 'テイカギョウ',
        'status': 'offline',
        'created_at': '2024-01-03T12:00:00Z',
        'last_active': '2024-01-14T18:45:00Z'
    },
    {
        'id': 4,
        'platform': 'TikTok',
        'nickname': 'djy ',
        'status': 'online',
        'created_at': '2024-01-04T13:00:00Z',
        'last_active': '2024-01-15T16:10:00Z'
    },
    {
        'id': 5,
        'platform': '小红书',
        'nickname': '小红书账号',
        'status': 'error',
        'created_at': '2024-01-05T14:00:00Z',
        'last_active': '2024-01-13T09:30:00Z'
    }
]

@accounts_bp.route('/accounts', methods=['GET'])
def get_accounts():
    """获取所有账号列表"""
    platform = request.args.get('platform')
    search = request.args.get('search', '').lower()
    
    filtered_accounts = accounts_data
    
    # 平台筛选
    if platform and platform != 'all':
        filtered_accounts = [acc for acc in filtered_accounts if acc['platform'] == platform]
    
    # 搜索筛选
    if search:
        filtered_accounts = [acc for acc in filtered_accounts if search in acc['nickname'].lower()]
    
    return jsonify({
        'success': True,
        'data': filtered_accounts,
        'total': len(filtered_accounts)
    })

@accounts_bp.route('/accounts/<int:account_id>', methods=['GET'])
def get_account(account_id):
    """获取单个账号详情"""
    account = next((acc for acc in accounts_data if acc['id'] == account_id), None)
    
    if not account:
        return jsonify({
            'success': False,
            'message': '账号不存在'
        }), 404
    
    return jsonify({
        'success': True,
        'data': account
    })

@accounts_bp.route('/accounts', methods=['POST'])
def create_account():
    """创建新账号"""
    data = request.get_json()
    
    if not data or not data.get('platform') or not data.get('nickname'):
        return jsonify({
            'success': False,
            'message': '平台和昵称不能为空'
        }), 400
    
    new_account = {
        'id': max([acc['id'] for acc in accounts_data]) + 1 if accounts_data else 1,
        'platform': data['platform'],
        'nickname': data['nickname'],
        'status': 'online',
        'created_at': datetime.now().isoformat() + 'Z',
        'last_active': datetime.now().isoformat() + 'Z'
    }
    
    accounts_data.append(new_account)
    
    return jsonify({
        'success': True,
        'data': new_account,
        'message': '账号创建成功'
    }), 201

@accounts_bp.route('/accounts/<int:account_id>', methods=['PUT'])
def update_account(account_id):
    """更新账号信息"""
    account = next((acc for acc in accounts_data if acc['id'] == account_id), None)
    
    if not account:
        return jsonify({
            'success': False,
            'message': '账号不存在'
        }), 404
    
    data = request.get_json()
    
    if data.get('nickname'):
        account['nickname'] = data['nickname']
    if data.get('status'):
        account['status'] = data['status']
    
    account['last_active'] = datetime.now().isoformat() + 'Z'
    
    return jsonify({
        'success': True,
        'data': account,
        'message': '账号更新成功'
    })

@accounts_bp.route('/accounts/<int:account_id>', methods=['DELETE'])
def delete_account(account_id):
    """删除账号"""
    global accounts_data
    account = next((acc for acc in accounts_data if acc['id'] == account_id), None)
    
    if not account:
        return jsonify({
            'success': False,
            'message': '账号不存在'
        }), 404
    
    accounts_data = [acc for acc in accounts_data if acc['id'] != account_id]
    
    return jsonify({
        'success': True,
        'message': '账号删除成功'
    })

@accounts_bp.route('/accounts/platforms', methods=['GET'])
def get_platforms():
    """获取所有平台列表"""
    platforms = list(set([acc['platform'] for acc in accounts_data]))
    
    return jsonify({
        'success': True,
        'data': platforms
    })

