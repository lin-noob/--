var WINDOW_RATE_ARRAY = [];
var octApiKey = 'd85066eb';

$(function(){
	// init
	getRateInfo();
	bomName();
	userConfirmClumnSelectFuc();
	initUploadBtn('#testUploadFile', uploadFilefile_id_1);
	reloadBomFileFuc();
	startEmptyBom();
})
/*
@currency : 用户当前货币单位 默认USD
@rate : [type = Array] ex: [1, 2, 3] CNY:USD:EUR
*/
function Bom(currency, rate) {
	currency = (currency && currency == '€') ? 'EUR' : 'USD';
	this.fileForm = $('#bom_file_upload_form');
	this.total = $('#total');
	this.batchSize = $('#batchSize');
	this.table = $('.bom-tool-table');
	this.removeBtn = $('.js-remove');
	this.partSearchInput = $('#add_part');
	this.partSearchBtn = $('.add-part');
	this.partSearchQty = $('.addPartQty');
	this.searchResultBox = $('.search-result');
	this.searchNoReuslt = $('.no-result');
	this.searchLoadingImg = $('#searchLoadingImg');
	this.bomToolFooter = $('.bom-tool-footer');
	this.bomName = $('.input-times-group input[name="bomName"]');
	this.addToCartBtn = $('#add_bom_to_cart');

	this.baseUrl = 'http://octopart.com/api/v3/parts';
	this.searchUrl = this.baseUrl + '/search';
	this.matchUrl = this.baseUrl + '/match';
	this.apiKey = octApiKey;

	this.userCruncy = currency || 'USD';

	this.offerRuleLevel1 = ['Digi-Key', 'Mouser', 'Future Electronics', 'arrow', 'Avnet Express Asia', 'Avnet', 'Avnet Express'];
	this.offerRuleLevel2 = ['element14 APAC', 'Onlinecomponents.com'];
	
	this.currencyRate = rate || [6.47, 1, 0.92, 1.36]; // cny , usd, eur, sgd
	this.currencySymbol = this.userCruncy == 'USD' ? '$' : '€';

	this.naString = '<font class="danger-text">N/A</font>';
	this.noMatch = '<font class="danger-text">No match</font>';
	this.samePartText = 'This part already in list';
	this.partCount = 1;
	this.needFeatchSelfData = [];

}

Bom.prototype = {
	init: function(){
		var _this = this;
		_this.resultSearch();
		_this.resultListClick();
		_this.removeBtnClick();
		_this.qtyIptChangeEvent();
		_this.batchIptChangeEvent();
		_this.numberInputRequied();
		_this.replaceSelectStyle();
		_this.addToCart();
	},
	addToCart: function(){
		var _this = this;
		
		_this.addToCartBtn.click(function(event) {

			var data = _this.returnCartJson();
			$.ajax({
				url: 'http://www.pcbcart.com/cart.php?target=cart&action=add',
				type: 'POST',
				dataType: 'json',
				data: {item_type: 'bom', data: data},
			})
			.done(function(res) {
				console.log(res);
			})
			.fail(function(err) {
				console.log(err);
			})
		});

		$('.export-btn').click(function(event) {
			var data = _this.returnCartJson();
			exportFile(data);
		});
		$('#save-btn').click(function(event) {
			var data = _this.returnCartJson();
			autoSaveFile(data)
		});
	},
	resultListClick: function(){
		var _this = this;
		_this.searchResultBox.on('click', 'a', function(event) {
			event.preventDefault();
			var data = $(this).data();

			_this.partSearchInput.val(data.mpn);
			_this.partSearchInput.data(data);
			_this.partSearchQty.focus();
			_this.activePartSearchBtn();
			_this.hideSearchResultBox();
		});
	},
	removeBtnClick: function(){
		var _this = this;
		_this.table.on('click', '.js-remove', function(event) {
			event.preventDefault();
			$(this).parents('tr').remove();
			_this.partCount--;
			_this.partCountReset();
			_this.getTotal();
		});
	},
	partCountReset: function(){
		var _this = this;
		_this.table.find('tbody tr').each(function(index, el) {
			$(el).find('.coner-label').text(index+1 + '.');
		});
	},
	getTotal: function(){
		var _this = this,
			trs = _this.table.find('tbody tr'),
			total = 0;

		$.each(trs, function(i, el) {
			var hiddenBatchTotal = $(el).find('input[name="hiddenBatchTotal"]').val() > 0 ? $(el).find('input[name="hiddenBatchTotal"]').val()*1 : 0;
			total += hiddenBatchTotal;
		});
		_this.total.text(_this.currencySymbol + ' ' +total.toFixed(2))
		return total.toFixed(2);
	},
	returnCartJson: function (){
		var _this = this,
			json = {
				name: _this.bomName.val(),
				batchSize: _this.batchSize.val()*1,
				total: _this.getTotal()*1,
				userCruncy: _this.userCruncy,
				line: []
			};

		_this.table.find('tbody tr').each(function(index, el) {
			var tr = $(el),
				isNoMatch = tr.data().isNoMatch,
				unitPrice = parseFloat(tr.find('input[name="hiddenMinPrice"]').val()),
				qty = parseFloat(tr.find('input.partQtyIpt').val()),
				lineTotal = parseFloat((unitPrice * qty).toFixed(5)),
				batchTotal = parseFloat((lineTotal * _this.batchSize.val()*1).toFixed(5)),
				sellerUrl = tr.find('input[name="sellerUrl"]').val(),
				octUrl = tr.find('input[name="octUrl"]').val(),
				isReplace = parseFloat(tr.find('input[name="isReplace"]').val());
			//导出文件
			//if (isNoMatch) return;

			var obj = {
				partNumber: tr.find('.userPartNumber').text(),
				qty: qty,
				mpn: tr.find('h4.mpn-number').text(),
				manufacturer: tr.find('h4.mpn-number').siblings('span.company').text(),
				des: tr.find('td.description p').attr('title'),
				distributor: tr.find('td.sku h4.seller').text(),
				distributorUrl: sellerUrl,
				sku: tr.find('td.sku p.sku').text(),
				stock: parseFloat(tr.find('td.sku p.stock font').text()),
				moq: parseFloat(tr.find('td.sku p.moq font').text()),
				octUrl:octUrl,
				unitPrice: unitPrice,
				lineTotal: lineTotal,
				batchTotal: batchTotal,
				isReplace: isReplace
			};
			json.line.push(obj);
		});

		console.log(json);
		return json;
	},
	resultSearch: function() {
		var _this = this;
		var timer;

		_this.partSearchInput.keyup(function(event) {
			clearTimeout(timer);
			_this.unactivePartSearchBtn();

			var e = event || window.event;
			if (e.keyCode != 38 && e.keyCode != 40 && e.keyCode != 13 && e.keyCode != 108 && e.keyCode != 37 && e.keyCode != 39) {
				_this.hideSearchResultBox();
				if ($(this).val().trim().length >= 3) {
					_this.showSearchLoadingImg();
					timer = setTimeout(function(){
						_this.getResultData();
					}, 400);
				}
			}
		});

		$(document).click(function(e) {
			if (!_this.searchResultBox.has(e.target).length && !_this.searchResultBox.is(e.target)) {
				_this.hideSearchResultBox();
			}
		});
		$(window).keyup(function(event) {
			var e = event || window.event;
			if (_this.searchResultBox.is(':visible')) {
				switch (e.keyCode) {
					case 13:
						_this.searchResultBox.find('li.active a').trigger('click');
						break;
					case 108:
						_this.searchResultBox.find('li.active a').trigger('click');
						break;
					case 40:
						var isSelected = _this.searchResultBox.find('li.active').length ? _this.searchResultBox.find('li.active').next() : _this.searchResultBox.find('li').eq(0);
						isSelected.addClass('active').siblings().removeClass('active');
						break;
					case 38:
						var isSelected = _this.searchResultBox.find('li.active').length ? _this.searchResultBox.find('li.active').prev() : _this.searchResultBox.find('li').eq(0);
						isSelected.addClass('active').siblings().removeClass('active');
						break;
				}
			};
		});
		
		_this.partSearchQty.keyup(function(event) {
			var e = event || window.event;
			if (e.keyCode == 13 || e.keyCode == 108) {
				_this.partSearchBtn.trigger('click');
				$(this).blur();
			}
		});
	},
	getResultData: function() {
		var _this = this;
		var q = _this.partSearchInput.val();
		var searchApi = _this.searchApi(q);

		$.getJSON(searchApi.url, searchApi.args, function(data) {
			_this.emptySearchResultBox();
			if (data['results'].length > 0) {
				_this.hideSearchNoReuslt();
				$.each(data['results'], function(i, result){
		            var part = result['item'];
		            part.orangeMpn = part['mpn'];
		            var li = $('<li></li>');
		            var t = part['mpn'];
		            if (t.indexOf(q.toUpperCase()) > -1) {
		            	t = t.replace(q.toUpperCase(), '<strong>'+q+'</strong>')
		            }
		            var a = $('<a></a>').html(t+'<span>'+part['manufacturer']['name']+'</span>');
		            a.data(part);
		            li.append(a);
		            _this.searchResultBox.append(li);
		        });
			}else{
				_this.showSearchNoReuslt();
			}
			 
			_this.hideSearchLoadingImg();
			return _this.showSearchResultBox();
	    });
	},
	searchApi: function(q){
		var _this = this;
		var url = _this.searchUrl;
		url += '?callback=?';
		url += '&apikey=' + _this.apiKey;
		// uid Digi-Key: "99095803b5a44ece"

		var  args = {
			q: q,
			'pretty_print': true,
			'include[]': 'descriptions'
		};
		return {
			url: url,
			args: args
		}
	},
	partSearchBtnClick: function(){
		var _this = this;
		var data = _this.partSearchInput.data();
		var qty = _this.partSearchQty.val();
		var tr = $('<tr></tr>');
		var html = _this.makeUpTrHtml(data, qty);
		var trs = _this.table.find('tbody tr');
		var isSame = 0;
		if (trs.length > 0) {
			$.each(trs, function(i, el) {
				if ($(el).data().mpn == data.orangeMpn) {
					isSame = 1;
				}
			});
		}
		if (isSame) {
			return _this.showSamePartAlert();
		};

		tr.data(data);
		tr.append(html);
		_this.table.find('tbody').append(tr);
		_this.getTotal();
	},
	upperToTable: function(data, qty) {
		var _this = this;
		var html = _this.makeUpTrHtml(data, qty);
		var tr = $('<tr></tr>');
		var trs = _this.table.find('tbody tr');
		var isSame = 0;

		if (trs.length > 0) {
			$.each(trs, function(i, el) {
				// 对比用户传的mpn值是否有相同
				if ($(el).data().mpn == data.orangeMpn) {
					isSame = 1;
				}
			});
		}

		// if (isSame) {
		// 	return ;
		// };

		tr.data(data);
		tr.append(html);

		_this.table.find('tbody').append(tr);
		_this.getTotal();
	},
	batchIptChangeEvent: function(){
		var _this = this;
		_this.batchSize.keyup(function(event) {
			var v = $(this).val().trim();
				v = parseInt(v, 10);

			if (isNaN(v)) v = 1;

			var	trs = _this.table.find('tbody tr'),
				$batchTd,
				qty,
				unitPrice,
				newContext,
				hiddenBatchTotal;

			$.each(trs, function(i, el) {
				var data = $(el).data(),
					qty = $(el).find('input.partQtyIpt').val(),
					html = _this.makeUpTrHtml(data, qty);

				$(el).html(html);	
			});

			_this.getTotal();
		});
	},
	qtyIptChangeEvent: function(){
		var _this = this;
		$('input.partQtyIpt').live('keyup', function(event) {
			event.preventDefault();
			var e = event || window.event;
			if (e.keyCode == 37 || e.keyCode == 38 || e.keyCode == 39 || e.keyCode == 40) return;
			if ($(this).attr('readonly')) return;
			var qty = $(this).val(),
				data = $(this).parents('tr').data(),
				html;
			var qty = parseInt(qty, 10);

			if (isNaN(qty)) return;

			html = _this.makeUpTrHtml(data, qty);
			$(this).parents('tr').html(html).find('.partQtyIpt').focusEnd();
			_this.getTotal();
		});
	},
	// reSearchParts
	reSearchParts: function(ary){
		var _this = this,
			queries = [];
		$.each(ary, function(index, val) {
			queries.push({mpn_or_sku: ary[i]});
		});

		var args = {
	        queries: JSON.stringify(queries),
	        'pretty_print': true
	    };
		var url = '';
		$.getJSON(url, args, function(json, textStatus) {
			
		});
	},
	makeUpTrHtml: function(data, qty) {
		var qty = qty || 1;
		if (!qty) return;
		var _this = this;
		var tr = $('<tr></tr>');
		var offers = data ? data.offers : [];
		var pricesList = [],pricesEl = [], backsEl = [], stockAry = [], stockElAry = [], chioceList, minPrice, maxStorck, html;
		var batchSizeQty = parseInt(_this.batchSize.val(), 10) || 1;
		var partTotalQty = qty * batchSizeQty;
		var matchNum = 0;

		matchOfferRule(offers, _this.offerRuleLevel1)
		
		function matchOfferRule(offers, rule, callback){
			var rule = _this.upperCaseName(rule),
				nextLevelAry = [];

			$.each(offers, function(i, el) {
				var name = el.seller.name.toUpperCase();

				if (rule.indexOf(name) > -1) {

					el.moq = (el.moq != null) ? el.moq : 1;
					if(el.in_stock_quantity < partTotalQty * 1.2) {
						el.noStockQty = true;
					}else{
						el.noStockQty = false;
					};
					if(el.moq > partTotalQty) {
						el.noMoqQty = true;
					}else{
						el.noMoqQty = false;
					};
					var prices = _this.exchangeBeUserCruncy(el.prices), price; 

					if (prices.length == 0) {
						return;
					}else if(prices.length == 1){
						price = prices[0][1];
						if (el.moq > partTotalQty) {
							price = 0;
							el.nextLevelMoqPrice = prices[0][1];
							el.moqFalse = true;
						}
					}else{
						for (var j = 0; j < prices.length - 1; j++) {
						 	var nowQty = parseFloat(prices[j][0]);
							var nextQty = parseFloat(prices[j+1][0]);
							var lastQty = parseFloat(prices[prices.length - 1][0]);
							var firstQty = parseFloat(prices[0][0]);
							if(partTotalQty >= nowQty && partTotalQty < nextQty) {
								price = prices[j][1];
								qtyy = prices[j][0];
								break;
							}else if(partTotalQty >= lastQty){
								price = prices[prices.length - 1][1];
								qtyy = prices[prices.length - 1][0];
								break;
							}else if(partTotalQty < firstQty){
								price = 0;

								if (el.moq > partTotalQty) {
									price = 0;
									el.nextLevelMoqPrice = prices[j][1];
									el.moqFalse = true;
								}
								break;
							}
						}

					}

					price = ( price == 0 || price == undefined )? 99999 : price;
					el.choicePrice = price;

					if ( el.moqFalse != undefined)  backsEl.push(el);
					if (price == 0 || price == undefined || el.noStockQty) return;

					pricesEl.push(el);
				}else {
					nextLevelAry.push(el);
				};
			});
			if (pricesEl.length == 0) {
				matchNum++;
				if (matchNum > 1) return;

				return arguments.callee(nextLevelAry, _this.offerRuleLevel2);
			}
			return pricesEl;
		};
		
		var clearAry = [], needAry;

		if (pricesEl.length == 0 && backsEl.length > 0 ) {
			pricesEl = backsEl;
		}

		$.each(pricesEl, function(i, el) {
			if (el.noMoqQty == false && el.noStockQty == false) {
				clearAry.push(el);
			};
		});
		if (clearAry.length > 0) {
			needAry = clearAry;
		}else{
			needAry = pricesEl;
		};



		

		$.each(needAry, function(i, el) {
			pricesList.push(el.choicePrice);
		});

		minPrice = getMaximin(pricesList, 'min');

		for(var h =0; h<pricesList.length; h++){
			if(pricesList[h]*1 == minPrice) {
				if (minPrice >= 99999) {
					minPrice = 0;
					continue;
				}
				stockAry.push(needAry[h].in_stock_quantity);
				stockElAry.push(needAry[h]);
			}
		}
		maxStorck = getMaximin(stockAry, 'max');

		chioceList = stockElAry[stockAry.indexOf(maxStorck)];

		console.log(data.orangeMpn,data, pricesEl,  needAry, pricesList, minPrice,stockAry, maxStorck, chioceList)
		// if (needAry.length == 1 && minPrice == 0 && needAry[0]['nextLevelMoqPrice'] != undefined) {
		// 	chioceList = needAry[0];
		// 	minPrice = parseFloat(needAry[0]['nextLevelMoqPrice']);
		// }

		if (needAry.length > 0 && pricesList.length > 0 && minPrice == 0 && needAry[0]['nextLevelMoqPrice'] != undefined) {
			minPrice = 99999;
			$.each(needAry, function(index, el) {
				if (parseFloat(el.nextLevelMoqPrice) < minPrice) {
					minPrice = parseFloat(el.nextLevelMoqPrice);
					chioceList = el;
				}
			});
		}

		var seller = chioceList ? chioceList.seller.name : _this.naString,
			product_url	= chioceList ? chioceList.product_url : 'none',
			octopart_url	=  data.octopart_url ? data.octopart_url : 'none',
			mpn = data.mpn != '' ? data.mpn : _this.noMatch,
			sku = chioceList ? chioceList.sku : _this.noMatch,
			manufacturerName = (mpn != _this.noMatch) ? data.manufacturer.name : '',
			stock = chioceList ? chioceList.in_stock_quantity : _this.naString,
			moq = chioceList ? chioceList.moq : 1,
			moq = (moq != null) ? moq : 1,
			des = (mpn != _this.noMatch) ? data.descriptions : 'No description',
			des = data.descriptions.length > 0 ? data.descriptions[0].value : 'No description',
			title = data.descriptions.length > 0 ? data.descriptions[0].value : 'N/A',
			hiddenMinPrice = minPrice  ? minPrice.toFixed(5) : 0,
			unitPrice = minPrice ? _this.currencySymbol + ' ' + (minPrice).toFixed(5) : _this.naString,
			lineTotal = minPrice ? _this.currencySymbol + ' ' + (minPrice * qty).toFixed(5) : _this.naString,
			hiddenBatchTotal = minPrice ? (minPrice*qty*batchSizeQty).toFixed(5) : 0;
			batchTotal = minPrice ? _this.currencySymbol + ' ' + (minPrice*qty*batchSizeQty).toFixed(5) : _this.naString,
			pointpoint = des.length > 140 ? '...' : '',
			userMpn = data.orangeMpn ? data.orangeMpn : data.mpn,
			iptReadonly = data.mpn.length > 0 ? '' : 'readonly',
			indexNum = data.index != undefined  ? data.index + 1 : _this.partCount + 1;

		if (!chioceList) {
			data.isNoMatch = true;
			if (!data.hasFilterFeatch) {
				var needFeatchList = {mpn: userMpn, qty: qty, index: indexNum};
				data.hasFilterFeatch = true;
				_this.needFeatchSelfData.push(needFeatchList);
			}
		}

		if (chioceList && chioceList.noStockQty == true ) {
			stock = '<p class="company stock danger-text float-left">stock: <font>'+stock+'</font> </p>';
		}else {
			stock = '<p class="company stock float-left">stock: <font>'+stock+'</font> </p>';
		};

		if (chioceList && chioceList.noMoqQty == true) {
			moq = '<p class="moq danger-text">moq: <font>'+moq+'</font></p>';
		}else{
			moq = '<p class="moq">moq: <font>'+moq+'</font></p>';
		}
		
		if (chioceList) {
			var distributorHtml = '<h4 class="seller">'+seller+'<input type="hidden" name="sellerUrl" value="'+product_url+'" /></h4><p class="sku">'+sku+'</p>' + stock + moq;
		}else{
			var distributorHtml = _this.naString;
		}

		_this.partCount++;

		return html = '<td nowrap class="body-times center npl"><span class="js-remove"></span></td>'
		+'<td nowrap class="part-number nbr"><span class="coner-label">'+ indexNum + '.' + '</span><font class="userPartNumber">'+ userMpn +'</font><input type="hidden" name="hiddenMinPrice" value="'+hiddenMinPrice+'" /></td>'
	 				+'<td nowrap class="qty center npl"><input type="text" class="partQtyIpt requiedNumber" '+iptReadonly+' value="'+qty+'" /></td>'
	 				+'<td nowrap class="mpn">'
	 					+'<h4 class="mpn-number">'+mpn+'<input type="hidden" name="octUrl" value="'+octopart_url+'" /></h4>'
	 					+'<span class="company">'+manufacturerName+'</span>'
	 				+'</td>'
	 				+'<td class="description pr20">'
	 					+'<p title="'+title+'">'+des.slice(0, 110) + pointpoint + '</p>'
	 				+'</td>'
	 				+'<td nowrap class="sku">'+distributorHtml+'</td>'
	 				+'<td nowrap class="unit-price">'
	 					+''+unitPrice+''
	 				+'</td>'
	 				+'<td class="line-total">'
	 					+''+lineTotal+''
	 				+'</td>'
	 				+'<td nowrap class="batch-total">'
	 					+'<input type="hidden" name="hiddenBatchTotal" value="'+hiddenBatchTotal+'" />'+batchTotal+''
	 				+'</td>'
	 				+'<td nowrap class="replace">'
	 					+'<div class="replace-select awasome-select"><ul class="awasome-select-list" style="display: none;"><li data-value="1">Yes</li><li data-value="0">No</li></ul><div class="awasome-select-text">Yes</div><input type="hidden" name="isReplace" value="1"></div>'
	 				+'</td>';
	},
	numberInputRequied: function(){
		var _this = this;
		$('input.requiedNumber').live('keyup', function(event) {
			var e = event || window.event;
			if (e.keyCode == 37 || e.keyCode == 38 || e.keyCode == 39 || e.keyCode == 40) return;

			if ($(this).is('.addPartQty')) var addPartQty = true;

			var v = $(this).val().trim();
			var newValue = parseInt(v, 10);

			if (!newValue) newValue = '';
			if (isNaN(newValue)) {
				newValue = addPartQty ? '' : '';
			}

			$(this).val(newValue)
		});
		$('input.requiedNumber').live('blur', function(event) {
			var v = $(this).val().trim();
			var newValue = parseInt(v, 10);
			if (!newValue) newValue = 1;
			$(this).val(newValue)
		});
	},
	replaceSelectStyle: function(tr){
		var _this = this;
		$('.awasome-select').live('click', function(event) {
			//$('.awasome-select-list').hide();
			var $c = $(this).find('.awasome-select-list');
			if ($c.is(':hidden')) {
				$c.show()
			}else{
				$c.hide();
			}
		});
		$('.awasome-select-list li').live('click', function(event) {
			event.stopPropagation();
			var v = $(this).attr('data-value');
			var t = $(this).text();
			var $p = $(this).parent();
			$p.siblings('input[type="hidden"]').val(v);
			$p.siblings('div.awasome-select-text').text(t)
			$p.hide();
		});

		//tr.find('.awasome-select').colaSelect();
	},
	upperCaseName: function(offers){
		if (offers.length  == 0) return [];
		for (var i = 0; i < offers.length; i++) {
			offers[i] = offers[i].toUpperCase();
		}
		return offers;
	},
	showSearchResultBox: function(){
		var _this = this;
		this.searchResultBox.show();
	},
	hideSearchResultBox: function(){
		var _this = this;
		this.searchResultBox.hide();
	},
	emptySearchResultBox: function(){
		var _this = this;
		this.searchResultBox.empty();
	},
	showSearchNoReuslt: function(){
		var _this = this;
		this.searchNoReuslt.show();
	},
	hideSearchNoReuslt: function(){
		var _this = this;
		this.searchNoReuslt.hide();
	},
	showSearchLoadingImg: function(){
		var _this = this;
		this.searchLoadingImg.show();
	},
	hideSearchLoadingImg: function(){
		var _this = this;
		this.searchLoadingImg.hide();
	},
	clearAddPartIpt: function(){
		var _this = this;
		_this.partSearchInput.val('');
		_this.partSearchQty.val('');
	},
	activePartSearchBtn: function(){
		var _this = this;
		_this.partSearchBtn.addClass('active').bind('click', function(){
			_this.partSearchBtnClick();
			_this.clearAddPartIpt();
			return _this.unactivePartSearchBtn();
		});
	},
	unactivePartSearchBtn: function(){
		var _this = this;
		_this.partSearchBtn.removeClass('active').unbind();
	},
	exchangeBeUserCruncy: function(obj){
		var _this = this, chioceAry = [], objAry = [];
		for(var p in obj) objAry.push(p);
		if (objAry.length == 0) return chioceAry;
		for (var key in obj) {
			chioceAry = _this.exchangeCruncy(obj[key], key, _this.userCruncy);
			//continue;
		}

		return chioceAry;
	},
	showSamePartAlert: function() {
		var _this = this;
		var html = '<div class="isSamePartAlert">'
	 		+'<i class="isSamePartAlertArrow"></i>'
	 		+'<div class="isSamePartAlertBox">'
	 			+''+_this.samePartText+''
	 		+'</div>'
	 	+'</div>';
	 	_this.bomToolFooter.append(html).find('.isSamePartAlert').fadeIn(300).delay(3000).fadeOut(300, function() {
	 		$(this).remove();
	 	});
	},
	exchangeCruncy: function (ary, selfCruncy, toCruncy) {
		var _this = this,
			cruncyFactor = 1,
			cnyRate = _this.currencyRate[0],
			usdRate = _this.currencyRate[1],
			eurRate = _this.currencyRate[2],
			sgdRate = _this.currencyRate[3],
			newObj = $.extend(true, [], ary);
		/*
		1:6:10
		*/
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
			newObj[i][1] = (el[1] / cruncyFactor).toFixed(5);
		});

		return newObj;
	}
}

function bomName(){
	var $box = $('.bom-name-box');
	var $copyName = $('.copyName');
	var $ipt = $box.find('input');
	var $focus = $box.find('.focus');
	var $empty = $box.find('.js-empty');
	var $btnOk = $box.find('.js-ok-btn');
	var $btnCancel = $box.find('.js-cancel-btn');
	var sourceVal;
	$ipt.focus(function(event) {
		focusShow();
		sourceVal = $(this).val();
		$(this).addClass('active');
	});
	$ipt.keyup(function(event) {
		var w = $(this).siblings('.copyName');
		var maxLength = 450;

		w.text($(this).val())

		$(this).width(w.outerWidth() + 5);
		if ($(this).outerWidth() >= 450) {
			$(this).width(maxLength + 5)
		};
	});
	$btnOk.click(function(event) {
		if ($ipt.val().trim()) {
			
		}else{
			iptVal('undefined BOM');
		}
		focusHide();
		$ipt.removeClass('active');
	});
	$btnCancel.click(function(event) {
		$ipt.val(sourceVal);
		focusHide();
		$ipt.removeClass('active');
	});
	$empty.click(function(event) {
		iptVal('');
		$ipt.focus();
	});
	function iptVal(value) {
		$ipt.val(value);
	}
	function focusShow(){
		$focus.css('visibility', 'visible');
	}
	function focusHide(){
		$focus.css('visibility', 'hidden');
	}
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
function getMaximin (arr,maximin) {
	if (arr.length == 0) return 0;
    if (maximin == "max") {
        return Math.max.apply(Math, arr);
    }else if (maximin == "min") {
        return Math.min.apply(Math, arr);
    }
};
function startEmptyBom(){
	$('#createNewBomBtn').click(function(event) {
		bomToolBoxShow(function(){
			var bomTool = new Bom(WINDOW_USER_CURRENCY_UNIT, WINDOW_RATE_ARRAY);
			bomTool.init();
		})
	});
}
function exportFile(data){
	var url = 'http://www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/bom/report';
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
	.fail(function(err) {
		console.log(err);
	})
}
function autoSaveFile(data){
	var url = 'http://www.pcbcart.com/api.php?requestUrl=http://api.pcbcart.com/bom/save';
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
	.fail(function(err) {
		console.log("error", err);
	})
}
/*
提交流程：
1：上传文件 Fuc:initUploadBtn
2：得到文件clumn Fuc:parseBomFile
3：自动匹配clumn Fuc:autoSelectOption
4：生成select Fuc:makeUpClumnSelect
5：点击Continue按钮提交parts准备查询 Fuc:selectContinue
6：递归预处理数据长度（大于20则递归查询） Fuc:spliceArrayToLimit
7: 将处理后的数据递归提交到OctopartAPI  Fuc:eachFetchBomParse
8：处理返回数据 得到Items Fuc:getOctopartBomParse
9：将返回的数据提交给bomTool 写进主容器 Fuc:bomTool.upperToTable
*/
var eachPoint = 0, eachLength = 0;
function initUploadBtn(id, callback){
	$(id).uploadify({
	    "height"          : 27,
	    "swf"             : "/skins/default/en/images/uploadify.swf",
	    "fileObjName"     : "download",
	    "buttonText"      : "<font></font>Choose file",
	    "uploader"        : "http://api.pcbcart.com/file/uploadbom",
	    "width"           : 110,
	    'removeTimeout'	  : 1,
	    "onUploadSuccess" : callback,
	    'onUploadStart'  : function(){
	    	$('.comp select').fadeOut(300, function(){
	    		$(this).remove();
	    		innerUploadBomHide(function(){
		    		bomLoadingShow();
		    	})
		    	$(id).siblings('.upload-status').text('File uploading...').show();
	    	})
	    },
	    'onFallback' : function() {
	        alert('未检测到兼容版本的Flash.');
	    }
	});
};
function uploadFilefile_id_1(file, data){
	var data = $.parseJSON(data);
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
    	bomUploadFileBoxShow()
    });
};
function parseBomFile(data) {
	$.ajax({
		url: 'http://api.pcbcart.com/bom/parse',
		type: 'GET',
		dataType: 'jsonp',
		data: {id: data}
	})
	.done(function(res) {
		var clumn = res.columns;

		makeUpClumnSelect(clumn);
		selectContinue(res.items);
	})
	.fail(function(err) {
		console.log(err);
	})
};
function autoSelectOption(select, valueAry) {
	var options = select.find('option');
	var isMatch = 0;

	$.each(options, function(i, val) {
		if (isMatch) return;
		$.each(valueAry, function(j) {
			var text = $(val).text();
			if (text.toUpperCase().trim() == valueAry[j].toUpperCase().trim()){
				select.find('option').eq(i).attr('selected', 'selected');
				return isMatch = 1;
			}
		});
	});
	$.each(options, function(i, val) {
		if (isMatch) return;
		$.each(valueAry, function(j) { 
			var text = $(val).text();
			if(text.toUpperCase().trim().indexOf(valueAry[j].toUpperCase().trim()) > -1){
				select.find('option').eq(i).attr('selected', 'selected');
				return isMatch = 1;
			}
		});
	});
	return isMatch;
};
function makeUpClumnSelect(data) {
	var $select = $('<select></select>'), select1, select2, select3;
	var abcAry = 'abcdefghijklmnopqrstuvwxyz'.toUpperCase();
	var i = 0;
	$.each(data, function(index, val) {
		var val = val || 'clumn[' + abcAry[i] + ']';
		var option = '<option data-clumn="clumn[' + abcAry[i] + ']" value="'+index+'">'+val+'</option>';
		$select.append(option);
		i++;
	});

	select1 = $select.clone().attr('name', 'mpn');;
	select2 = $select.clone().attr('name', 'manufacturer');;
	select3 = $select.clone().attr('name', 'qty');;

	var s1 = autoSelectOption(select1, ['Manufacturer Part Number', 'ManufacturerPartNumber', 'MPN', 'Part Number', 'PartNumber', 'Mfr. Part #', 'Mfr.Part#', 'Mfr.Part #', 'Mfr. Part#', 'Part #', 'Part#']);

	if (!s1) {
		select1.prepend(noMatchOption())
		select2.prepend(noMatchOption())
		select3.prepend(noMatchOption())
		optionBeClumnShow(select1)
		optionBeClumnShow(select2)
		optionBeClumnShow(select3)
	}else{
		var s2 = autoSelectOption(select2, ['Manufacturer', 'Mfr.']);
		var s3 = autoSelectOption(select3, ['Quantity', 'Qty']);
		if (!s2) {
			select2.prepend(noMatchOption())
		}
		if (!s3) {
			select3.prepend(noMatchOption())
		}
	}

	$('.comp.mpn').prepend(select1);
	$('.comp.manufacturer').prepend(select2);
	$('.comp.qty').prepend(select3);
};
function optionBeClumnShow(select){
	select.find('option').each(function(index, el) {
		var d = $(this).attr('data-clumn');
		$(this).text(d);
	});
}
function noMatchOption(){
	return '<option selected value="0">Please select</option>';
};
function selectContinue(data){
	var $btn = $('#selectContinue');
	var $form = $('#bom_file_upload_form');
	$btn.bind('click', function(event) {
		var mpn = $form.find('select').eq(0).val();
		var manufacturer = $form.find('select').eq(1).val();
		var qty = $form.find('select').eq(2).val();
		// 强制选择mpn栏
		if (mpn == 0) {
			return $form.find('select').eq(0).show()
		}
		// 强制选择制造商栏
		// if (manufacturer == 0) {
		// 	return $form.find('select').eq(1).show()
		// }
		// 强制选择数量栏
		if (qty == 0) {
			return $form.find('select').eq(2).show()
		}

		bomUploadFileBoxHide(function(){
			bomLoadingShow();
		});
		
		var newData =  parseSourceBomData(data, {mpn: mpn, manufacturer: manufacturer, qty: qty}),
			newData = spliceArrayToLimit(newData);

		$(this).unbind();
		eachFetchBomParse(newData)
	});
};
function parseSourceBomData(data, lineNumber){
	var mpn = lineNumber.mpn;
	var manufacturer = lineNumber.manufacturer;
	var quantity = lineNumber.qty;
	var queries = [], qty = [], obj = {}, manufacturers = [];
	$.each(data, function(i, line) {
		if (!line[mpn]) return
		obj = {
			mpn_or_sku: line[mpn],
			reference: i,
			//brand: line[manufacturer]
		};
		queries.push(obj);
		qty.push(parseInt(line[quantity], 10));
		manufacturers.push(line[manufacturer]);
	});
	return {a: queries, b: qty, c: manufacturers};
};
function spliceArrayToLimit(obj){
	var newAry = [],
		newQty = [],
		newManu = [],
		arys = obj.a,
		qtys = obj.b,
		manufacturers = obj.c;
	do {
		newAry.push(arys.splice(0, 20));
		newQty.push(qtys.splice(0, 20));
		newManu.push(manufacturers.splice(0, 20));
	}
	while(arys.length);
	eachLength = newAry.length;

	return {
		a: newAry, b: newQty, c: newManu
	}
};
function eachFetchBomParse(obj){
	var bomTool = new Bom(WINDOW_USER_CURRENCY_UNIT, WINDOW_RATE_ARRAY);
	getOctopartBomParse(obj, bomTool);
};
function getOctopartBomParse(obj, bomTool){

	var url = "http://octopart.com/api/v3/parts/match";
    url += "?apikey="+octApiKey+"";
    url += "&callback=?";
    var line = obj.a[eachPoint];
	var qty = obj.b[eachPoint];
	var manufacturer = obj.c[eachPoint];
    var queries = line;
    var qtys = qty;
    var count = 0;
    var args = {
        queries: JSON.stringify(queries),
        'pretty_print': true,
		'include[]': 'descriptions'
    };

    $.getJSON(url, args, function(response){
        var qr = response['request']['queries'];
        $.each(qr, function(i, query) {
            var qty = qtys[i] || 1;
            var items = response['results'][i].items;
            var orangeMpn = query.mpn_or_sku;
            var orangeManufacturer = query.brand;
            var item = {};
            count = eachPoint*20 + i;
            // 返回的供应商数量为1时 直接采用该供应商
            if (items.length == 1) {
            	item = items[0];
            }else if(items.length > 1){
            	/*
            	返回的供应商数量大于1时 
            	若用户指定了厂商
            	从中找出能匹配上用户bom指定厂商的供应商
            	若找不到，直接采用第一家，
            	若未指定
            	*/
            	if (!manufacturer[i]) {
            		item = items[0];
            	}else{
            		for (var j = 0; j < items.length; j++) {
	            		if(items[j].manufacturer.name == manufacturer[i]) {
	            			item = items[j];
	            			break;
	            		}else{
	            			item = items[0];
	            		}
	            	}
            	}
            	
            }else{
            	item = {
            		mpn: '',
            		offers: [],
            		descriptions: [],
            		manufacturer: {
            			name: ""
            		}
            	};
            }

            //console.log(item, orangeMpn, manufacturer[i])
            item.orangeMpn = orangeMpn;
            item.index = count;
            bomTool.upperToTable(item, qtys[i]);
        });
        eachPoint++;
        if (eachPoint == eachLength) {

        	bomTool.init();
    		bomTool.partCount = count+1;

    		if (bomTool.needFeatchSelfData.length > 0) {
    			console.log(bomTool.needFeatchSelfData);
    		}
    		bomLoadingHide(function(){
        		bomToolBoxShow();
        	});
        }else{
        	return getOctopartBomParse(obj, bomTool);
        }
    });
};
function writeBomName(string){
	var s = string.lastIndexOf('.');
	s = string.slice(0, s);

	$('h2.file-name').text(s);
	$('.input-times-group').find('input[type="text"]').val(s).attr('size', s.length + 3);
	$('.input-times-group').find('.copyName').text(s);
};
function makeColaSelect(){
	var html = '<ul class="replace-select" data-name="isReplace"><li data-value="1">Yes</li><li data-value="0">No</li></ul>';
	return $(html).colaSelect();
};
function userConfirmClumnSelectFuc(){
	$('.comp select').live('change', function(){
		if ($(this).val() == 0) {
			$(this).siblings('span.err-text').show();
		}else{
			$(this).siblings('span.err-text').hide();
		}
	})
}
function reloadBomFileFuc(){
	$('#reloadBomFileBtn').click(function() {
		var $a = $('#testUploadFile');

		$a.find('object').trigger('load');
	});
}
function getRateInfo(){
	$.ajax({
		url: 'http://api.pcbcart.com/config/rate',
		type: 'GET',
		dataType: 'jsonp'
	})
	.done(function(res) {
		var rate;
		for (var i = 0; i < res.length; i++) {
			rate = parseFloat(res[i].rate);
			if(res[i].name == 'RMB'){
				WINDOW_RATE_ARRAY[0] = rate;
			}else if(res[i].name == 'USD'){
				WINDOW_RATE_ARRAY[1] = rate;
			}else if(res[i].name == 'EUR'){
				WINDOW_RATE_ARRAY[2] = rate;
			}else if(res[i].name == 'SGD'){
				WINDOW_RATE_ARRAY[3] = rate;
			}
		}
	})
	.fail(function(err) {
		console.log(err);
	})
}



// input框 光标位置控制
$.fn.setCursorPosition = function(position){
    if(this.lengh == 0) return this;
    return $(this).setSelection(position, position);
}

$.fn.setSelection = function(selectionStart, selectionEnd) {
    if(this.lengh == 0) return this;
    input = this[0];

    if (input.createTextRange) {
        var range = input.createTextRange();
        range.collapse(true);
        range.moveEnd('character', selectionEnd);
        range.moveStart('character', selectionStart);
        range.select();
    } else if (input.setSelectionRange) {
        input.focus();
        input.setSelectionRange(selectionStart, selectionEnd);
    }

    return this;
}

$.fn.focusEnd = function(){
    this.setCursorPosition(this.val().length);
}