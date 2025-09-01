Vue.config.delimiters = ['$[', ']$'];

Vue.filter('fixed5', function(v){
	return parseFloat((v*1).toFixed(5))
})
Vue.filter('fixed4', function(v){
	return parseFloat((v*1).toFixed(4))
})
Vue.filter('fixed2', function(v){
	return parseFloat((v*1).toFixed(2))
})
var vm = new Vue({
	el: '#bomApp',
	data: {
		bomName: 'New Bom',
		items: [],
		batchSize: 1,
		currency: '$',
		subTotalLoading: false,
		partsSearchWord: '',
		partsSearchQty: '',
		partsSearchLoading: false,
		partsSearchNoResultLoading: false,
		partsSearchList: [],
		partsSearchItem: []
	},
	init: function(){
		console.log('init');
	},
	beforeCompile: function(){
		console.log('beforeCompile');
	},
	created: function(){
		console.log('created');
	},
	watch: {
		'partsSearchWord': function(val, oldVal) {
			this.partsSearchEvent();
		}
	},
	computed: {
		subTotal: function(){
			var items = this.items,
				_total = 0, _fakeTotal = 0, _fakeQty ,_price, _qty;

			$.each(items, function(index, item) {
				if (!item.offers.length) return;
				_price = item.offers[0].price || 0;

				if(item.case == '0201') {
					_fakeQty = 50;
					_price = itemInitFilter(item, (item.quantity*1 + 50)).offers[0].price
					console.log(_price)
				}else if(item.case == '0402') {
					_fakeQty =  20;
				}else {
					_fakeQty = 0;
				}

				_qty = item.quantity*1;

				_fakeTotal += _price * _fakeQty;
				_total += _price * _qty;
			});

			return (_total * this.batchSize) + _fakeTotal;
		},
		secondSubTotal: function(){
			var _total;
			if (this.subTotal < 1000 ) {
				_total = this.subTotal * 1.1;
			}else if( 1000 <= this.subTotal && this.subTotal < 5000) {
				_total = this.subTotal * 1.08;
			}else if(5000 <= this.subTotal && this.subTotal < 10000) {
				_total = this.subTotal * 1.06; 
			}else if(this.subTotal >= 10000) {
				_total = this.subTotal * 1.05;
			}
			return _total;
		}
	},
	methods: {
		sortUnableItem: function(){
			var items = $.extend(true, [], this.items), _items;
			_items = sortItemArray(items);

			this.items = _items;
		},
		replaceMainItem: function(key, index){
			var _cloneOffers = this.items[index].offers;
			var _mainItem = _cloneOffers.splice(key, 1);
			_cloneOffers.unshift(_mainItem[0]);
		},
		removeItem: function(index){
			var item = this.items[index];
			return this.items.$remove(item);
		},
		partsSearchItemClick: function(index) {
			var _item = this.partsSearchList[index].item;
			this.$set('partsSearchItem', [_item]);
			this.$set('partsSearchQty', 1);
			$('#add_part').val(_item.mpn).siblings('.addPartQty').focus();
		},
		partsSearchAddBtn: function(){
			var $btn = $('.add-part');
			if (!$btn.hasClass('active')) return;

			this.partsSearchItem[0].quantity = this.partsSearchQty;
			this.partsSearchItem[0].sourcePartNumber = this.partsSearchItem[0].mpn;

			var _item = itemInitFilter(this.partsSearchItem[0], this.batchSize);

			this.items.push(_item);
			this.$set('partsSearchItem', []);
			this.$set('partsSearchQty', '');
			this.$set('partsSearchWord', '');
			$('#add_part').val('');
		},
		partsSearchEvent: function(){
			var _this = this;
			var q = this.partsSearchWord;
			if (!q.trim()) return this.$set('partsSearchItem', []);
			var _url = Bom.baseUrl + '/search';
			_url += '?callback=?';
			_url += '&apikey=' + Bom.octApiKey,
			_args = {
				q: q,
				'pretty_print': true,
				'include[]': 'descriptions'
			};

			_this.$set('partsSearchList', []);
			this.partsSearchLoading = true;

			$.getJSON(_url, _args, function(data) {
				if (data.results.length > 0) {
			        _this.$set('partsSearchList', data.results)
				}else{
					_this.partsSearchNoResultLoading = true;
				}
				_this.partsSearchLoading = false;
		    });
		},
		rowIptChangeEvent: function(index) {
			var item = $.extend(true, {}, this.items[index]);
			if (item.mpn == '') return;
			var _offerReMatchArray = itemInitFilter(item, this.batchSize, {
				returnOffer: true
			})
			return this.items[index].offers = _offerReMatchArray;
		},
		batchSizeLoad: function(){
			this.subTotalLoading = true;
		},
		batchSizeIptChangeEvent: function(){
			var items = $.extend(true, [], this.items);
			
			for (var i = 0; i < items.length; i++) {
				items[i].offers = itemInitFilter(items[i], this.batchSize, { returnOffer: true });
			}

			this.items = items;
			Vue.nextTick(function () {
				vm.subTotalLoading = false;
			})
		},
		makeNewBom: function(){
			this.bomName = 'New Bom';
			this.items = [];
			this.batchSize = 1;
			this.partsSearchWord = '';
			this.partsSearchList = [];
			this.partsSearchItem = [];
			bomToolBoxShow(function(){
				if ($('#bom_file_upload_form').is(':visible')) {
					$('#bom_file_upload_form').hide();
				}
			})
		}
	}
})

$(function(){
	initUploadBtn('#testUploadFile', uploadFilefile_id_1);
	baseUiEvent();
	ruleGroup();
	autoCopyrightPosition();
	getRateInfo();
	bomSaveExportEvent();
})

var Bom = {
	baseUrl: '//octopart.com/api/v3/parts',
	octApiKey : 'd85066eb',
	eachLength : 0,
	eachPoint : 0,
	itemQtys : [],
	itemCases : [],
	itemPartNumbers : [],
	itemManufacturers : [],
	itemsData : [],
	offerRuleLevel1 : ['Digi-Key', 'Mouser', 'Future Electronics', 'arrow', 'Avnet Express Asia', 'Avnet', 'Avnet Express'],
	offerRuleLevel2 : ['element14 APAC', 'Onlinecomponents.com'],
	offerRuleGroup: [],
	currencyRate : [6.47, 1, 0.92, 1.36], // cny , usd, eur, sgd
	userCruncy : 'USD',
	currencySymbol : '$',
	accptyCruncy: ['USD', 'EUR' ,'CNY' ,'SGD']
}
// 匹配厂商名称统一大写
function ruleGroup(){
	var _ary = [];
	$.each(Bom.offerRuleLevel1.concat(Bom.offerRuleLevel2), function(index, el) {
		_ary[index] = el.toUpperCase();
	});

	return Bom.offerRuleGroup = _ary;
}
// 初始化Bom
function initBomData(){
	Bom.eachLength = 0;
	Bom.eachPoint = 0;
	Bom.itemQtys = [];
	Bom.itemPartNumbers = [];
	Bom.itemManufacturers = [];
	Bom.itemsData = []
}
// 初始化上传按钮
function initUploadBtn(id, callback){
	$(id).uploadify({
	    "height"          : 27,
	    "swf"             : "/skins/default/en/images/uploadify.swf",
	    "fileObjName"     : "download",
	    "buttonText"      : "<font></font>Choose file",
	    "uploader"        : "https://api.pcbcart.com/file/uploadbom",
	    "width"           : 110,
	    'removeTimeout'	  : 1,
	    "onUploadSuccess" : callback,
	    'onUploadStart'  : function(){

    		innerUploadBomHide(function(){
	    		bomLoadingShow();
	    	})
	    	$(id).siblings('.upload-status').text('File uploading...').show();

	    },
	    'onUploadError': function(err) {
	    	console.log(err)
	    	alert('上传错误,请稍后再试,或联系管理员。')
	    },
	    'onFallback' : function() {
	        alert('未检测到兼容版本的Flash.');
	    }
	});
};
function uploadFilefile_id_1(file, data){
	console.log(data)
	var data = JSON.parse(data);
	var name = 'testUploadFile';
	if(data.status){
    	$("input[name="+name+"]").val(data.data);
    	$("input[name="+name+"]").siblings('p.upload-status').text('Success upload : ' +data.info);

    	writeBomName(data.info);
    	parseBomFile(data.data.id);
    } else {
    	$("input[name="+name+"]").siblings('p.upload-status').text('Error : ' +data.info);
    }
    bomLoadingHide(function(){
    	if ($('#bom_tool_form').is(':visible')) {
    		bomToolBoxHide();
    	}
    	if (Bom.eachPoint != 0) {
    		initBomData();
    	}
    	bomUploadFileBoxShow()
    });
};
// bomName 截取
function writeBomName(string){
	var s = string.lastIndexOf('.');
	s = string.slice(0, s);

	vm.bomName = s;
	$('.input-times-group').find('input[type="text"]').attr('size', s.length + 3);
};
// 解析bom文件
function parseBomFile(data) {
	$.ajax({
		url: '//api.pcbcart.com/bom/parse',
		type: 'GET',
		dataType: 'jsonp',
		data: {id: data}
	})
	.done(function(res) {
		var clumn = res.columns;

		makeUpClumnSelect(res.columns);
		selectContinue(res.items);
	})
	.fail(function(err) {
		console.log(err);
		confirm('服务器错误,请重试')
	})	
};
// 加载默认匹配项
function selectContinue(data){
	var $btn = $('#selectContinue');
	var $form = $('#bom_file_upload_form');
	$btn.bind('click', function(event) {
		var mpn = $form.find('select').eq(0).val();
		var manufacturer = $form.find('select').eq(1).val();
		var qty = $form.find('select').eq(2).val();
		var _case = $form.find('select').eq(3).val();
		// 强制选择mpn栏

		if (!mpn) {
			return $form.find('.err-text').eq(0).show()
		}else{
			$form.find('.err-text').eq(0).hide();
		}
		if (!qty) {
			return $form.find('.err-text').eq(2).show()
		}else {
			$form.find('.err-text').eq(2).hide();
		}

		bomUploadFileBoxHide(function(){
			bomLoadingShow();
		});
		
		var newData =  parseSourceBomData(data, {mpn: mpn, manufacturer: manufacturer, qty: qty, case: _case});

		$(this).unbind();
		initUserCurrency();
		eachFetchBomParse(newData);
	});
};
// 查询oct接口
function eachFetchBomParse(data){
	var _url = Bom.baseUrl + "/match";
	    _url += "?apikey="+Bom.octApiKey+"";
	    _url += "&callback=?",
	    args = {
	        queries: JSON.stringify(data[Bom.eachPoint]),
	        'pretty_print': true,
			'include[]': 'descriptions'
	    };

	$.getJSON(_url, args, function(response){
        var qr = response['request']['queries'],
        	res = response['results'];
        console.log(response);
        $.each(res, function(index, el) {
        	Bom.itemsData.push(el);
        });
        Bom.eachPoint++;
        // 排队轮询  oct接口单次请求json列表最大长度20限制
        if (Bom.eachPoint == Bom.eachLength) {
        	bomLoadingHide(function(){
        		var _data = bomDataQtyManufacturerInit(Bom.itemsData);//处理源res
        		parseFinishedDataInit(_data);//转化res 初始化UI
        		bomToolBoxShow(function(){
					autoCopyrightPosition();
					$('#bom-tool-head').pin({
						containerSelector: '.bom-tool-wrap'
					});
				});
        	});
        }else{
        	return eachFetchBomParse(data);
        }
    });
}

function bomDataQtyManufacturerInit(data) {
	var _sourceQty, _sourcePartNumber, _itemManufacturers, _itemCase;
	$.each(data, function(i, el) {
		_sourceQty = Bom.itemQtys[i];
		_sourcePartNumber = Bom.itemPartNumbers[i];
		_itemManufacturers = Bom.itemManufacturers[i];
		_itemCase = Bom.itemCases[i];

		if (el.items.length > 0) {
			for (var j = 0; j < el.items.length; j++) {
				if(el.items[j].manufacturer.name.toUpperCase() == _itemManufacturers.toUpperCase()) {
					el.items[0] = el.items[j];
					break;
				}
			}
			el.items[0].quantity = _sourceQty;
			el.items[0].sourcePartNumber = _sourcePartNumber;
			el.items[0].case = _itemCase;
		}else {
			el.items[0] = {
				mpn: '',
				quantity: _sourceQty,
				sourcePartNumber: _sourcePartNumber,
				case: _itemCase,
        		offers: [],
        		descriptions: { value: 'No description'},
        		manufacturer: {}
			}
		}
	});

	return data;
}

function parseFinishedDataInit(ary) {
	var _itemArray = [];

	$.each(ary, function(i, el) {
		_items = el.items;
		_item = _items[0];

		if (_item.mpn != '') {
			_item = itemInitFilter(_item, vm.batchSize);
			if (!_item.descriptions) _item.descriptions = { value: 'No description'};
		}
		_itemArray.push(_item);
	});

	//_itemArray = sortItemArray(_itemArray);

	vm.$set('items', _itemArray);
} 

function itemOfferFilter(item) {
	var _ary = [];
	$.map(item.offers, function(offer, index) {
		// 过滤供应商
		if (Bom.offerRuleGroup.indexOf(offer.seller.name.toUpperCase()) == -1) {
			return delete item.offers[index];
		};
		// 过滤非指定货币的价格
		for (var p in offer.prices) {
			if (Bom.accptyCruncy.indexOf(p) == -1) {
				delete offer.prices[p]
			}else {
				// exchangeCruncy(ary, selfCruncy, toCruncy)
				exchangeCruncy(offer.prices[p], p, Bom.userCruncy)
			};
		}
		if (!Object.getOwnPropertyNames(offer.prices).length) return delete item.offers[index];
	});

	$.each(item.offers, function(index, offer) {
		if (offer != null) _ary.push(offer);
	});

	return _ary;
}
function containsAll(str) {
	if(!str) return false;
	var _str = str.toUpperCase();
	for(var i = 1; i < arguments.length; i++) {
		var needle = arguments[i].toUpperCase();
		eval('var re=/\\b'+needle+'\\b/')
		if(re.test(_str)) return true;
	}
	return false;
}
// Item筛选条件Fuc
function itemInitFilter(item, batchSize, config) {
	var _item = $.extend(true, {}, item),
	batchSize = batchSize || 1,
	_sourceQty = _item.quantity * batchSize,
	_offerArray = [] , _offerMatchArray = [],
	_backOfferArray = [], _priceArray = [], _fisrtLevelArray = [], _secondLevelArray = [], _priceListMin = 0, _levelMatch = 0, _isBackStatus = 0;
	// Item中供应商不存在 直接返回该Item
	if (!_item.offers.length) return _item;
	// 如果配置了只返回offer数组 或者 配置为batchSize事件 则Item.offers 无需经过itemOfferFilter函数预处理 (UI初始化的时候已经处理过)
	if (config && (config.returnOffer || config.batchSizeEvent )) {
		_offerArray = _item.offers;
	}else {
		// 初始化Item中的descriptions属性
		_item.descriptions = $.isArray(_item.descriptions) ? _item.descriptions[0] : (_item.descriptions || { value: 'No description'});

		if(containsAll(_item.descriptions ? _item.descriptions.value : undefined, 'Fuse', 'Switch', 'Relay', 'Battery', 'Switches')) {
			_item.isWrongOffer = true;
		}else {
			_item.isWrongOffer = false;
		}
		// 预处理Item.offers
		_offerArray = itemOfferFilter(_item);
	}

	$.each(_offerArray, function(index, offer) {
		// 标记库存小于订货量的1.2倍的供应商
		if (offer.in_stock_quantity < _sourceQty * 1.2) {
			offer.no_stock = true;
		}else {
			offer.no_stock = false;
		}
		// 标记不满足最小起订量的供应商
		if (offer.moq > _sourceQty ) {
			offer.no_moq = true;
		}else {
			offer.no_moq = false;
		}
		// 找出每个供应商在当前订货量下价格
		for (var cur in offer.prices) {
			var _prices = offer.prices[cur];

			if (_prices.length == 1) {
				offer.price = _prices[0][1];
				offer.moq = _prices[0][0];
				if (_sourceQty < _prices[0][0]) {
					offer.no_moq = true; 
				}else {
					offer.no_moq = false; 
				}
			}else {
				for (var j = 0; j < _prices.length - 1; j++) {
					var nowQty = parseFloat(_prices[j][0]);
					var nextQty = parseFloat(_prices[j+1][0]);
					var lastQty = parseFloat(_prices[_prices.length - 1][0]);
					var firstQty = parseFloat(_prices[0][0]);

					if(_sourceQty >= nowQty && _sourceQty < nextQty) {
						offer.price = _prices[j][1];
						break;
					}else if(_sourceQty >= lastQty) {
						offer.price = _prices[_prices.length - 1][1];
						break;
					}else if(_sourceQty < firstQty) {
						offer.no_moq = true;
						offer.price = _prices[0][1];
						break;
					}
				}
			}
		}
		// 将不满足最小起订量和库存要求的推入备用供应商列表
		if (offer.no_moq || offer.no_stock) {
			return _backOfferArray.push(offer);
		}

		_offerMatchArray.push(offer);
	});

	// 若一二级都没有符合要求的供应商
	if (!_offerMatchArray.length) {
		// 直接启用备用供应商
		_offerMatchArray = _backOfferArray;
		_isBackStatus = 1;
	}
	// 筛选出一二级供应商类目
	$.each(_offerMatchArray, function(index, offer) {
		if (Bom.offerRuleLevel1.indexOf(offer.seller.name.toUpperCase()) > -1) {
			_fisrtLevelArray.push(offer);
			_priceArray.push(offer.price);
		}else {
			_secondLevelArray.push(offer);
		};
	});
	// 判断是否要进行下一轮匹配
	if (!_fisrtLevelArray.length) {
		$.each(_secondLevelArray, function(index, offer) {
			_priceArray.push(offer.price);
		});
		_levelMatch = 2;
	}else {
		_levelMatch = 1;
	}
	// 求出供应商中的最低报价
	_priceListMin = getMaxmin(_priceArray, 'min');
	// 将最低报价的供应商放置数组的第一位
	$.each(_offerMatchArray, function(index, offer) {
		if (offer.price == _priceListMin) {
			_offerMatchArray.splice(index, 1);
			_offerMatchArray.unshift(offer);
		}
	});
	// 如果在阶级供应商中都没找到匹配项 则进行后备筛选
	if (!_isBackStatus) {
		_offerMatchArray = _offerMatchArray.concat(_backOfferArray);
	}
	// 配置了只返回item.offers 选项
	if (config && config.returnOffer) return _offerMatchArray;

	_item.offers = _offerMatchArray;

	return _item;
}

function exchangeCruncy(ary, selfCruncy, toCruncy) {
	var cruncyFactor = 1,
		cnyRate = Bom.currencyRate[0],
		usdRate = Bom.currencyRate[1],
		eurRate = Bom.currencyRate[2],
		sgdRate = Bom.currencyRate[3];

	if (selfCruncy == 'USD' || selfCruncy == 'EUR' || selfCruncy == 'CNY' || selfCruncy == 'SGD') {
		if (toCruncy == 'USD') {
			if (selfCruncy == 'EUR') {
				// USD to EUR
				cruncyFactor = eurRate / usdRate;
			}else if (selfCruncy == 'CNY'){
				// USD to CNY
				cruncyFactor = cnyRate / usdRate;
			}else if (selfCruncy == 'SGD') {
				cruncyFactor = sgdRate / usdRate;
			}
		}else if(toCruncy == 'EUR'){
			if (selfCruncy == 'USD') {
				// EUR to USD
				cruncyFactor = usdRate / eurRate;
			}else if (selfCruncy == 'CNY'){
				// EUR to CNY
				cruncyFactor = cnyRate / eurRate;
			}else if (selfCruncy == 'SGD') {
				cruncyFactor = sgdRate / eurRate;
			}
		}else if(toCruncy == 'CNY'){
			if (selfCruncy == 'USD') {
				// CNY to USD
				cruncyFactor = usdRate / cnyRate;
			}else if (selfCruncy == 'EUR'){
				// EUR to CNY
				cruncyFactor = eurRate / cnyRate;
			}else if (selfCruncy == 'SGD') {
				cruncyFactor = sgdRate / cnyRate;
			}
		}else if (toCruncy == 'SGD'){
			if (selfCruncy == 'USD') {
				// CNY to USD
				cruncyFactor = usdRate / sgdRate;
			}else if (selfCruncy == 'EUR'){
				// EUR to CNY
				cruncyFactor = eurRate / sgdRate;
			}else if (selfCruncy == 'CNY') {
				cruncyFactor = cnyRate / sgdRate;
			}
		}else {
			cruncyFactor = 0;
		};
	}else {
		cruncyFactor = 0;
	};

	$.each(ary, function(i, el) {
		ary[i][1] = parseFloat((el[1] / cruncyFactor).toFixed(5));
	});

	return ary;
}

function parseSourceBomData(data, lineNumber){
	var mpn = lineNumber.mpn;
	var manufacturer = lineNumber.manufacturer;
	var quantity = lineNumber.qty;
	var _case = lineNumber.case;
	var queries = [], obj = {};
	$.each(data, function(i, line) {
		if (!line[mpn]) return;
		obj = {
			mpn_or_sku: line[mpn],
			reference: i
		};

		Bom.itemQtys.push(line[quantity]);
		Bom.itemPartNumbers.push(line[mpn]);
		Bom.itemManufacturers.push(line[manufacturer]);
		Bom.itemCases.push(line[_case]);
		queries.push(obj);
	});

	var newAry = [],
		arys = queries;
	do {
		newAry.push(arys.splice(0, 20));
	}
	while(arys.length);
	Bom.eachLength = newAry.length;

	return newAry;
};

function makeUpClumnSelect(clumns) {
	var _html="<option value>Select</option>";
	var selectPartNumberBlurWord = ['Manufacturer Part Number', 'ManufacturerPartNumber', 'MPN', 'Part Number', 'PartNumber', 'Mfr. Part #', 'Mfr.Part#', 'Mfr.Part #', 'Mfr. Part#', 'Part #', 'Part#'];
	var selectManufacturerBlurWord = ['Manufacturer', 'Mfr.'];
	var selectQuantityBlurWord = ['Quantity', 'Qty'];
	var selectCaseBlurWord = ['Case'];
	var abcAry = 'abcdefghijklmnopqrstuvwxyz'.toUpperCase();

	$('.title-select').empty();
	$.each(clumns, function(index, val) {
		_html += "<option value="+index+">"+val+"</option>";
	});

	$('.title-select').html(_html);

	var s1 = autoSelectOption($('#partNumberRow'), selectPartNumberBlurWord);
	if (s1) {
		autoSelectOption($('#manufacturerRow'), selectManufacturerBlurWord);
		autoSelectOption($('#quantityRow'), selectQuantityBlurWord);
		autoSelectOption($('#caseRow'), selectCaseBlurWord);


		$(".title-select").each(function(index, el) {
			$(el).find('option').each(function(j, k) {
				if ($(k).text() == '') $(k).remove();
			});
		});
	}else {
		$(".title-select").each(function(index, el) {
			$(el).find('option').each(function(j, k) {
				if (j == 0) return;
				$(k).text('column['+abcAry[j - 1]+']')
			});
		});
	}
}

function autoSelectOption(select, valueAry) {
	var options = select.find('option');
	var isMatch = 0;
	
	$.each(options, function(i, val) {
		var text = $(val).text();
		if (isMatch == 1) return;
		$.each(valueAry, function(j) {
			if (text.toUpperCase().trim() == valueAry[j].toUpperCase().trim() || text.toUpperCase().trim().indexOf(valueAry[j].toUpperCase().trim()) > -1){
				select.find('option').eq(i).attr('selected', 'selected');
				return isMatch = 1;
			}
		});
	});
	return isMatch;
};

function bomLoadingShow(callback){
	var $loading = $('#bom_loading_box');
	$loading.fadeIn(300, callback);
};
function bomLoadingHide(callback){
	var $loading = $('#bom_loading_box');
	$loading.fadeOut(300, callback);
};
function bomUploadFileBoxShow(callback){
	var $box = $('#bom_file_upload_form');
	$box.fadeIn(300, callback);
};
function bomUploadFileBoxHide(callback){
	var $box = $('#bom_file_upload_form');
	$box.fadeOut(300, callback);
};
function bomToolBoxShow(callback){
	var $box = $('#bom_tool_form');
	$box.fadeIn(300, callback);
};
function bomToolBoxHide(callback){
	var $box = $('#bom_tool_form');
	$box.fadeOut(300, callback);
};
function innerUploadBomBoxShow(callback){
	var $box = $('#innerUploadBom');
	$box.fadeIn(300, callback);
};
function innerUploadBomHide(callback){
	var $box = $('#innerUploadBom');
	$box.fadeOut(300, callback);
};
function getMaxmin (arr,maximin) {
	if (arr.length == 0) return 0;
    if (maximin == "max") {
        return Math.max.apply(Math, arr);
    }else if (maximin == "min") {
        return Math.min.apply(Math, arr);
    }
};

function baseUiEvent() {
	var $table = $('.bom-tool-table');

	$table.on('click', 'td.offer-list-par', function(event) {
		event.stopPropagation();
		var $list = $(this).find('.offer-list');
		if ($list.is(':visible')) {
			$list.hide()
			$(this).find('.arrow').removeClass('hover');
		}else {
			$('.offer-list').hide();
			$('.arrow').removeClass('hover');
			$list.show();
			$(this).find('.arrow').addClass('hover');
		}
	});

	$(document).click(function(event) {
		$('.offer-list, .search-result').hide();
		$('.arrow').removeClass('hover');
		vm.$set('partsSearchNoResultLoading', false);
	});
}

function getRateInfo(){
	$.ajax({
		url: '//api.pcbcart.com/config/rate',
		type: 'GET',
		dataType: 'jsonp'
	})
	.done(function(res) {
		var _rate;
		for (var i = 0; i < res.length; i++) {
			_rate = parseFloat(res[i].rate);
			if(res[i].name == 'RMB'){
				Bom.currencyRate[0] = _rate;
			}else if(res[i].name == 'USD'){
				Bom.currencyRate[1] = _rate;
			}else if(res[i].name == 'EUR'){
				Bom.currencyRate[2] = _rate;
			}else if(res[i].name == 'SGD'){
				Bom.currencyRate[3] = _rate;
			}
		}
	})
}
function initUserCurrency(){
	Bom.currencySymbol = WINDOW_USER_CURRENCY_UNIT || '$';
	Bom.userCruncy =  Bom.currencySymbol == '$' ? 'USD' : 'EUR';
	vm.currency = Bom.currencySymbol;
}

function sortItemArray(items){
	var _ableArray = [], _unableArray = [];
	$.each(items, function(index, item) {
		if (!item.offers.length || item.offers[0].no_stock || item.offers[0].no_moq || item.isWrongOffer) {
			_unableArray.push(item);
		}else {
			_ableArray.push(item);
		}
	});
	if (!_unableArray.length || !_ableArray.length) return items;
	return _ableArray.concat(_unableArray);
}

function bomSaveExportEvent(){
	$('.export-btn').click(function(event) {
		var data = returnJsonData();
		exportFile(data);
	});
	$('#save-btn').click(function(event) {
		var data = returnJsonData();
		autoSaveFile(data)
	});
}
function returnJsonData() {
	var $trs = $('.bom-tool-table tbody').find('tr');
	var _json, _line, _selectVal;
	_json = {
		name: $('input[name="bomName"]').val(),
		batchSize: vm.batchSize*1,
		total: vm.subTotal*1,
		userCruncy: Bom.userCruncy,
		line: []
	};
	$.each(vm.items, function(index, item) {
		_selectVal = $trs.eq(index + 1).find('select[name="isReplace"]').val();
		_line = {
			partNumber: item.sourcePartNumber,
			qty: item.quantity*1,
			mpn: item.mpn,
			manufacturer: item.manufacturer.name ,
			des: item.descriptions.value,
			distributor: item.offers[0] ? item.offers[0].seller.name : null,
			distributorUrl: item.offers[0] ? item.offers[0].product_url : null,
			sku: item.offers[0] ? item.offers[0].sku : null,
			stock: item.offers[0] ? item.offers[0].in_stock_quantity : null,
			moq: item.offers[0] ? item.offers[0].moq : null,
			octUrl:item.octopart_url || null,
			unitPrice: item.offers[0] ? item.offers[0].price : 0,
			lineTotal: item.offers[0] ? item.offers[0].price * item.quantity * 1 : 0,
			batchTotal: item.offers[0] ? item.offers[0].price * item.quantity * vm.batchSize * 1 : 0,
			isReplace: _selectVal
		};

		_json.line.push(_line);
	});
	return _json;
}
function autoSaveFile(data){
	var url = '//www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/bom/save';
	$.ajax({
		url: url,
		type: 'POST',
		dataType: 'json',
		data: data,
	})
	.done(function(res) {
		console.log("success auto save", res);
		if (res.status) {
			alert('save done!');
		}else {
			alert('save error, please try again...');
		}
	})
}
function exportFile(data){
	var url = '//www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/bom/report';
	var hiddenLink = $('#hiddenLink');
	$.ajax({
		url: url,
		type: 'POST',
		dataType: 'json',
		data: data,
	})
	.done(function(res) {
		if (res.status) {
			var downloadUrl = res.download_url;
			hiddenLink.attr('href', downloadUrl);
			setTimeout(function(){
				window.open(downloadUrl, '_blank')
			}, 200)
		}
	})
}
