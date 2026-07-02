// =====================================================================
// VAAPP PLUGIN: PHIM MA KINH DỊ (.NET)
[span_3](start_span)[span_4](start_span)// Chạy trên QuickJS Engine - Không sử dụng DOM/Window/Fetch[span_3](end_span)[span_4](end_span)
// =====================================================================

// ==========================================
[span_5](start_span)// 1. NHÓM CONFIG - KHAI BÁO PLUGIN[span_5](end_span)
// ==========================================

function getManifest() {
    return JSON.stringify({
        "id": "phimmakinhdi",
        "name": "Phim Ma Kinh Dị",
        "version": "1.0.0",
        [span_6](start_span)"baseUrl": "https://phimmakinhdi.net",[span_6](end_span)
        [span_7](start_span)"iconUrl": "https://phimmakinhdi.net/wp-content/themes/halimmovies/assets/images/favicon.png",[span_7](end_span)
        [span_8](start_span)"isEnabled": true,[span_8](end_span)
        [span_9](start_span)"isAdult": false,[span_9](end_span)
        [span_10](start_span)"type": "MOVIE",           // Thể loại phim[span_10](end_span)
        [span_11](start_span)"layoutType": "VERTICAL",  // Hiển thị dạng dọc[span_11](end_span)
        [span_12](start_span)[span_13](start_span)"playerType": "auto"       // Tự động nhận diện ExoPlayer hoặc WebView[span_12](end_span)[span_13](end_span)
    });
}

function getHomeSections() {
    return JSON.stringify([
        { "id": "phim-moi-cap-nhat", "name": "Phim Mới Cập Nhật", "slug": "phim-moi-cap-nhat" }
    ]);
}

function getPrimaryCategories() {
    return JSON.stringify([
        { "id": "phim-kinh-di", "name": "Phim Kinh Dị" },
        { "id": "phim-ma", "name": "Phim Ma" },
        { "id": "phim-chieu-rap", "name": "Phim Chiếu Rạp" }
    ]);
}

function getFilterConfig() {
    return JSON.stringify({
        "sortOptions": [
            { "id": "updated", "name": "Mới cập nhật" }
        ],
        "supportPage": true
    });
}

// ==========================================
[span_14](start_span)// 2. NHÓM URL - SINH ĐƯỜNG DẪN[span_14](end_span)
// ==========================================

function getUrlList(slug, filtersJson) {
    var baseUrl = "https://phimmakinhdi.net";
    var page = 1;
    
    if (filtersJson) {
        try {
            [span_15](start_span)var filters = JSON.parse(filtersJson);[span_15](end_span)
            if (filters.page) page = filters.page;
        } catch (e) {}
    }

    if (slug === "phim-moi-cap-nhat" || !slug) {
        return baseUrl + "/page/" + page;
    }
    return baseUrl + "/" + slug + "/page/" + page;
}

function getUrlSearch(keyword, filtersJson) {
    var baseUrl = "https://phimmakinhdi.net";
    [span_16](start_span)return baseUrl + "/?s=" + encodeURIComponent(keyword);[span_16](end_span)
}

function getUrlDetail(slug) {
    [span_17](start_span)var baseUrl = "https://phimmakinhdi.net";[span_17](end_span)
    if (slug.indexOf("http") === 0) {
        return slug;
    }
    return baseUrl + "/" + slug;
}

function getUrlCategories() { return ""; }
function getUrlCountries() { return ""; }
function getUrlYears() { return ""; }

// ==========================================
[span_18](start_span)// 3. NHÓM PARSER - XỬ LÝ DỮ LIỆU[span_18](end_span)
// ==========================================

// --- PARSE DANH SÁCH PHIM & TÌM KIẾM ---
function parseListResponse(html) {
    var items = [];
    [span_19](start_span)[span_20](start_span)// Regex quét theo cấu trúc thẻ halim-thumb chứa link và tiêu đề[span_19](end_span)[span_20](end_span)
    var regex = /<a\s+class="halim-thumb"\s+href="([^"]+)"\s+title="([^"]+)"/g;
    var match;

    [span_21](start_span)while ((match = regex.exec(html)) !== null) {[span_21](end_span)
        var fullUrl = match[1];
        var slug = fullUrl.replace("https://phimmakinhdi.net/", "");
        if (slug.endsWith("/")) {
            slug = slug.substring(0, slug.length - 1);
        }

        [span_22](start_span)// Tìm ảnh poster và nhãn tập phim đi kèm[span_22](end_span)
        var posterUrl = "https://phimmakinhdi.net/wp-content/uploads/default-poster.jpg"; 
        var subHtml = html.substring(match.index, match.index + 500);
        [span_23](start_span)var imgMatch = subHtml.match(/src="([^"]+)"/);[span_23](end_span)
        if (imgMatch) {
            posterUrl = imgMatch[1];
        }

        [span_24](start_span)var statusMatch = subHtml.match(/<span class="status">([^<]+)<\/span>/);[span_24](end_span)
        var episodeCurrent = statusMatch ? statusMatch[1].trim() : "HD";

        items.push({
            [span_25](start_span)[span_26](start_span)"id": slug,[span_25](end_span)[span_26](end_span)
            [span_27](start_span)[span_28](start_span)"title": match[2],[span_27](end_span)[span_28](end_span)
            [span_29](start_span)[span_30](start_span)"posterUrl": posterUrl,[span_29](end_span)[span_30](end_span)
            [span_31](start_span)[span_32](start_span)"episode_current": episodeCurrent,[span_31](end_span)[span_32](end_span)
            [span_33](start_span)[span_34](start_span)"quality": "HD"[span_33](end_span)[span_34](end_span)
        });
    }

    return JSON.stringify({
        [span_35](start_span)"items": items,[span_35](end_span)
        [span_36](start_span)"pagination": { "currentPage": 1, "totalPages": 99 }[span_36](end_span)
    });
}

function parseSearchResponse(html) {
    [span_37](start_span)return parseListResponse(html);[span_37](end_span)
}

// --- PARSE CHI TIẾT PHIM & TẬP PHIM ---
function parseMovieDetail(html) {
    var movieDetail = {
        [span_38](start_span)[span_39](start_span)"id": "",[span_38](end_span)[span_39](end_span)
        [span_40](start_span)[span_41](start_span)"title": "Đang cập nhật",[span_40](end_span)[span_41](end_span)
        [span_42](start_span)[span_43](start_span)"posterUrl": "",[span_42](end_span)[span_43](end_span)
        [span_44](start_span)[span_45](start_span)"description": "",[span_44](end_span)[span_45](end_span)
        [span_46](start_span)"servers": [],[span_46](end_span)
        [span_47](start_span)[span_48](start_span)"quality": "HD",[span_47](end_span)[span_48](end_span)
        [span_49](start_span)[span_50](start_span)"year": 2026,[span_49](end_span)[span_50](end_span)
        [span_51](start_span)"category": "Kinh Dị",[span_51](end_span)
        [span_52](start_span)"status": "Full"[span_52](end_span)
    };

    [span_53](start_span)// Lấy tiêu đề[span_53](end_span)
    var titleMatch = html.match(/<h1[^>]*class="[^"]*entry-title[^"]*"[^>]*>([^<]+)<\/h1>/) || html.match(/<title>([^<]+)<\/title>/);
    if (titleMatch) {
        movieDetail.title = titleMatch[1].replace(" | Phim Mới", "").trim();
    }

    [span_54](start_span)// Lấy mô tả nội dung[span_54](end_span)
    var descMatch = html.match(/<div[^>]*class="[^"]*film-content[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (descMatch) {
        movieDetail.description = descMatch[1].replace(/<[^>]*>/g, "").trim();
    }

    [span_55](start_span)[span_56](start_span)// Lấy danh sách tập bằng việc parse biến jsonEpisodes có sẵn trong script[span_55](end_span)[span_56](end_span)
    var jsonEpsMatch = html.match(/var\s+jsonEpisodes\s*=\s*(\[\[[\s\S]*?\]\]);/);
    if (jsonEpsMatch) {
        try {
            [span_57](start_span)var rawServers = JSON.parse(jsonEpsMatch[1]);[span_57](end_span)
            var parsedServers = [];

            for (var i = 0; i < rawServers.length; i++) {
                var rawEps = rawServers[i];
                var episodesList = [];

                for (var j = 0; j < rawEps.length; j++) {
                    var ep = rawEps[j];
                    episodesList.push({
                        [span_58](start_span)"id": ep.postUrl,       // Link này sẽ chuyển vào hàm giải mã video[span_58](end_span)
                        [span_59](start_span)"name": ep.episodeName,[span_59](end_span)
                        [span_60](start_span)"slug": ep.episodeSlug[span_60](end_span)
                    });
                }

                if (episodesList.length > 0) {
                    parsedServers.push({
                        [span_61](start_span)"name": "Server VIP " + (i + 1),[span_61](end_span)
                        [span_62](start_span)"episodes": episodesList[span_62](end_span)
                    });
                }
            }
            movieDetail.servers = parsedServers;
        } catch (e) {}
    }

    [span_63](start_span)[span_64](start_span)// Dự phòng quét bằng regex thủ công nếu biến jsonEpisodes bị trống[span_63](end_span)[span_64](end_span)
    if (movieDetail.servers.length === 0) {
        var epsRegex = /<li[^>]*><a\s+href="([^"]+)"[^>]*><span>([^<]+)<\/span>/g;
        var epMatch;
        var backupEpisodes = [];

        [span_65](start_span)while ((epMatch = epsRegex.exec(html)) !== null) {[span_65](end_span)
            backupEpisodes.push({
                [span_66](start_span)"id": epMatch[1],[span_66](end_span)
                [span_67](start_span)"name": epMatch[2].trim(),[span_67](end_span)
                [span_68](start_span)"slug": epMatch[2].trim().toLowerCase()[span_68](end_span)
            });
        }

        if (backupEpisodes.length > 0) {
            [span_69](start_span)movieDetail.servers = [{ "name": "Server Dự Phòng", "episodes": backupEpisodes }];[span_69](end_span)
        }
    }

    return JSON.stringify(movieDetail);
}

[span_70](start_span)[span_71](start_span)// --- GIẢI MÃ LINK VIDEO ĐỂ PHÁT (AJAX / EMBED)[span_70](end_span)[span_71](end_span) ---
function parseDetailResponse(html) {
    try {
        [span_72](start_span)var cfgMatch = html.match(/var\s+halim_cfg\s*=\s*(\{[\s\S]*?\})/);[span_72](end_span)
        if (!cfgMatch) {
            [span_73](start_span)return JSON.stringify({ url: "", isEmbed: false });[span_73](end_span)
        }
        
        [span_74](start_span)var cfg = JSON.parse(cfgMatch[1]);[span_74](end_span)
        var postData = "action=halim_get_video_player" +
                       "&post_id=" + cfg.post_id +
                       "&episode_slug=" + cfg.episode_slug +
                       "&server=" + cfg.server;

        [span_75](start_span)// Gửi lệnh POST AJAX trung gian lên hệ thống[span_75](end_span)
        return JSON.stringify({
            [span_76](start_span)[span_77](start_span)"url": "https://phimmakinhdi.net/wp-content/themes/halimmovies/halim-ajax.php",[span_76](end_span)[span_77](end_span)
            [span_78](start_span)[span_79](start_span)"isEmbed": true,[span_78](end_span)[span_79](end_span)
            [span_80](start_span)[span_81](start_span)"postBody": postData,[span_80](end_span)[span_81](end_span)
            [span_82](start_span)[span_83](start_span)"headers": {[span_82](end_span)[span_83](end_span)
                "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
                "X-Requested-With": "XMLHttpRequest",
                "Referer": "https://phimmakinhdi.net/"
            }
        });
    } catch (e) {
        [span_84](start_span)[span_85](start_span)return JSON.stringify({ url: "", isEmbed: false });[span_84](end_span)[span_85](end_span)
    }
}

function parseEmbedResponse(html, sourceUrl) {
    try {
        [span_86](start_span)// Xử lý dữ liệu trả về từ cổng AJAX[span_86](end_span)
        [span_87](start_span)if (sourceUrl.indexOf('halim-ajax.php') !== -1) {[span_87](end_span)
            [span_88](start_span)[span_89](start_span)var iframeMatch = html.match(/src="([^"]+)"/) || html.match(/href="([^"]+)"/);[span_88](end_span)[span_89](end_span)
            if (iframeMatch) {
                var embedUrl = iframeMatch[1].replace(/\\/g, "");
                
                if (embedUrl.indexOf('.m3u8') !== -1 || embedUrl.indexOf('.mp4') !== -1) {
                    return JSON.stringify({
                        [span_90](start_span)[span_91](start_span)"url": embedUrl,[span_90](end_span)[span_91](end_span)
                        [span_92](start_span)[span_93](start_span)"isEmbed": false,[span_92](end_span)[span_93](end_span)
                        "mimeType": embedUrl.indexOf('.m3u8') !== -1 ? [span_94](start_span)[span_95](start_span)"application/x-mpegURL" : "video/mp4"[span_94](end_span)[span_95](end_span)
                    });
                }
                
                return JSON.stringify({
                    [span_96](start_span)[span_97](start_span)"url": embedUrl,[span_96](end_span)[span_97](end_span)
                    [span_98](start_span)[span_99](start_span)"isEmbed": true,[span_98](end_span)[span_99](end_span)
                    [span_100](start_span)"headers": { "Referer": "https://phimmakinhdi.net/" }[span_100](end_span)
                });
            }
        }
        
        [span_101](start_span)// Cấp cuối cùng: Tìm link video trực tiếp[span_101](end_span)
        var fileMatch = html.match(/"file"\s*:\s*"(https?[^"]+)"/) || 
                        html.match(/source\s+src="([^"]+)"/) || 
                        [span_102](start_span)[span_103](start_span)html.match(/file:\s*'([^']+)'/);[span_102](end_span)[span_103](end_span)
                        
        if (fileMatch) {
            var videoUrl = fileMatch[1];
            var isHls = videoUrl.indexOf('.m3u8') !== -1;
            
            return JSON.stringify({
                [span_104](start_span)[span_105](start_span)"url": videoUrl,[span_104](end_span)[span_105](end_span)
                [span_106](start_span)[span_107](start_span)"isEmbed": false,[span_106](end_span)[span_107](end_span)
                "mimeType": isHls ? [span_108](start_span)[span_109](start_span)"application/x-mpegURL" : "video/mp4",[span_108](end_span)[span_109](end_span)
                [span_110](start_span)[span_111](start_span)"headers": { "Referer": sourceUrl }[span_110](end_span)[span_111](end_span)
            });
        }
    } catch (e) {}
    
    [span_112](start_span)return JSON.stringify({ "url": sourceUrl, "isEmbed": false });[span_112](end_span)
}